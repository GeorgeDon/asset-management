from uuid import UUID
from sqlalchemy import select, func, delete
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from typing import Optional
from app.models.category import Category, CategoryClosure
from app.schemas.category import CategoryCreate, CategoryUpdate, CategoryResponse, CategoryTreeResponse


class CategoryService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_categories(self, parent_id: Optional[UUID] = None, include_inactive: bool = False) -> list[Category]:
        query = select(Category)
        if parent_id is not None:
            query = query.where(Category.parent_id == parent_id)
        else:
            query = query.where(Category.parent_id.is_(None))
        if not include_inactive:
            query = query.where(Category.is_active == True)
        query = query.order_by(Category.name)
        result = await self.db.execute(query)
        return list(result.scalars().all())

    async def get_category_tree(self) -> list[CategoryTreeResponse]:
        query = select(Category).where(Category.parent_id.is_(None)).order_by(Category.name)
        result = await self.db.execute(query)
        root_categories = list(result.scalars().all())
        return [await self._build_category_tree(cat) for cat in root_categories]

    async def _build_category_tree(self, category: Category) -> CategoryTreeResponse:
        query = select(Category).where(Category.parent_id == category.id).order_by(Category.name)
        result = await self.db.execute(query)
        children = list(result.scalars().all())
        
        asset_count_query = select(func.count()).select_from(CategoryClosure).where(
            CategoryClosure.ancestor_id == category.id
        )
        asset_count_result = await self.db.execute(asset_count_query)
        asset_count = asset_count_result.scalar() or 0
        
        return CategoryTreeResponse(
            id=category.id,
            name=category.name,
            code=category.code,
            parent_id=category.parent_id,
            description=category.description,
            icon=category.icon,
            color=category.color,
            is_active=category.is_active,
            asset_count=asset_count,
            children=[await self._build_category_tree(child) for child in children],
            created_at=category.created_at.isoformat() if category.created_at else "",
            updated_at=category.updated_at.isoformat() if category.updated_at else "",
        )

    async def get_category_by_id(self, category_id: UUID) -> Optional[Category]:
        query = select(Category).where(Category.id == category_id)
        result = await self.db.execute(query)
        return result.scalar_one_or_none()

    async def create_category(self, data: CategoryCreate) -> Category:
        category = Category(
            name=data.name,
            code=data.code,
            parent_id=data.parent_id,
            description=data.description,
            depreciation_method=data.depreciation_method,
            default_useful_life=data.default_useful_life,
            icon=data.icon,
            color=data.color,
            is_active=data.is_active,
        )
        self.db.add(category)
        await self.db.flush()
        
        await self._update_closure_table(category.id, category.parent_id)
        
        await self.db.commit()
        await self.db.refresh(category)
        return category

    async def _update_closure_table(self, category_id: UUID, parent_id: UUID | None):
        await self.db.execute(
            delete(CategoryClosure).where(CategoryClosure.descendant_id == category_id)
        )
        
        await self.db.execute(
            CategoryClosure.__table__.insert().values(
                ancestor_id=category_id,
                descendant_id=category_id,
                depth=0
            )
        )
        
        if parent_id:
            ancestor_query = select(CategoryClosure).where(CategoryClosure.descendant_id == parent_id)
            ancestor_result = await self.db.execute(ancestor_query)
            ancestors = list(ancestor_result.scalars().all())
            
            for ancestor in ancestors:
                await self.db.execute(
                    CategoryClosure.__table__.insert().values(
                        ancestor_id=ancestor.ancestor_id,
                        descendant_id=category_id,
                        depth=ancestor.depth + 1
                    )
                )

    async def update_category(self, category_id: UUID, data: CategoryUpdate) -> Optional[Category]:
        category = await self.get_category_by_id(category_id)
        if not category:
            return None
        
        old_parent_id = category.parent_id
        
        update_data = data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(category, field, value)
        
        await self.db.flush()
        
        if data.parent_id is not None and data.parent_id != old_parent_id:
            await self._update_closure_table(category_id, data.parent_id)
            await self._rebuild_descendant_closures(category_id)
        
        await self.db.commit()
        await self.db.refresh(category)
        return category

    async def _rebuild_descendant_closures(self, category_id: UUID):
        query = select(CategoryClosure).where(CategoryClosure.ancestor_id == category_id)
        result = await self.db.execute(query)
        ancestors = list(result.scalars().all())
        
        for ancestor in ancestors:
            if ancestor.depth > 0:
                continue
            
            child_query = select(Category).where(Category.parent_id == ancestor.descendant_id)
            child_result = await self.db.execute(child_query)
            children = list(child_result.scalars().all())
            
            for child in children:
                await self.db.execute(
                    delete(CategoryClosure).where(
                        CategoryClosure.descendant_id == child.id,
                        CategoryClosure.ancestor_id.in_([a.ancestor_id for a in ancestors])
                    )
                )
                
                for ancestor in ancestors:
                    await self.db.execute(
                        CategoryClosure.__table__.insert().values(
                            ancestor_id=ancestor.ancestor_id,
                            descendant_id=child.id,
                            depth=ancestor.depth + 1
                        )
                    )
                
                await self._rebuild_descendant_closures(child.id)

    async def delete_category(self, category_id: UUID) -> bool:
        category = await self.get_category_by_id(category_id)
        if not category:
            return False
        
        asset_query = select(func.count()).select_from(CategoryClosure).where(
            CategoryClosure.ancestor_id == category_id
        )
        asset_result = await self.db.execute(asset_query)
        asset_count = asset_result.scalar() or 0
        
        if asset_count > 0:
            raise ValueError(f"Cannot delete category with {asset_count} associated assets")
        
        await self.db.execute(
            delete(CategoryClosure).where(
                (CategoryClosure.ancestor_id == category_id) |
                (CategoryClosure.descendant_id == category_id)
            )
        )
        
        await self.db.delete(category)
        await self.db.commit()
        return True

    async def get_descendant_ids(self, category_id: UUID) -> list[UUID]:
        query = select(CategoryClosure.descendant_id).where(
            CategoryClosure.ancestor_id == category_id,
            CategoryClosure.depth > 0
        )
        result = await self.db.execute(query)
        return list(result.scalars().all())
