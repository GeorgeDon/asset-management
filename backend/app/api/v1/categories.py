from fastapi import APIRouter, Depends, HTTPException, Query
from uuid import UUID
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.services.category_service import CategoryService
from app.schemas.category import (
    CategoryCreate,
    CategoryUpdate,
    CategoryResponse,
    CategoryTreeResponse,
)

router = APIRouter(prefix="/categories", tags=["Categories"])


@router.get("/", response_model=list[CategoryResponse])
async def list_categories(
    parent_id: Optional[UUID] = Query(None, description="Filter by parent ID"),
    include_inactive: bool = Query(False, description="Include inactive categories"),
    db: AsyncSession = Depends(get_db),
):
    service = CategoryService(db)
    categories = await service.get_categories(parent_id=parent_id, include_inactive=include_inactive)
    return [
        CategoryResponse(
            id=c.id,
            name=c.name,
            code=c.code,
            parent_id=c.parent_id,
            description=c.description,
            depreciation_method=c.depreciation_method,
            default_useful_life=c.default_useful_life,
            icon=c.icon,
            color=c.color,
            is_active=c.is_active,
            created_at=c.created_at.isoformat() if c.created_at else "",
            updated_at=c.updated_at.isoformat() if c.updated_at else "",
        )
        for c in categories
    ]


@router.get("/tree", response_model=list[CategoryTreeResponse])
async def get_category_tree(db: AsyncSession = Depends(get_db)):
    service = CategoryService(db)
    return await service.get_category_tree()


@router.get("/{category_id}", response_model=CategoryResponse)
async def get_category(category_id: UUID, db: AsyncSession = Depends(get_db)):
    service = CategoryService(db)
    category = await service.get_category_by_id(category_id)
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    return CategoryResponse(
        id=category.id,
        name=category.name,
        code=category.code,
        parent_id=category.parent_id,
        description=category.description,
        depreciation_method=category.depreciation_method,
        default_useful_life=category.default_useful_life,
        icon=category.icon,
        color=category.color,
        is_active=category.is_active,
        created_at=category.created_at.isoformat() if category.created_at else "",
        updated_at=category.updated_at.isoformat() if category.updated_at else "",
    )


@router.post("/", response_model=CategoryResponse, status_code=201)
async def create_category(data: CategoryCreate, db: AsyncSession = Depends(get_db)):
    service = CategoryService(db)
    category = await service.create_category(data)
    return CategoryResponse(
        id=category.id,
        name=category.name,
        code=category.code,
        parent_id=category.parent_id,
        description=category.description,
        depreciation_method=category.depreciation_method,
        default_useful_life=category.default_useful_life,
        icon=category.icon,
        color=category.color,
        is_active=category.is_active,
        created_at=category.created_at.isoformat() if category.created_at else "",
        updated_at=category.updated_at.isoformat() if category.updated_at else "",
    )


@router.put("/{category_id}", response_model=CategoryResponse)
async def update_category(
    category_id: UUID,
    data: CategoryUpdate,
    db: AsyncSession = Depends(get_db),
):
    service = CategoryService(db)
    category = await service.update_category(category_id, data)
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    return CategoryResponse(
        id=category.id,
        name=category.name,
        code=category.code,
        parent_id=category.parent_id,
        description=category.description,
        depreciation_method=category.depreciation_method,
        default_useful_life=category.default_useful_life,
        icon=category.icon,
        color=category.color,
        is_active=category.is_active,
        created_at=category.created_at.isoformat() if category.created_at else "",
        updated_at=category.updated_at.isoformat() if category.updated_at else "",
    )


@router.delete("/{category_id}", status_code=204)
async def delete_category(category_id: UUID, db: AsyncSession = Depends(get_db)):
    service = CategoryService(db)
    try:
        deleted = await service.delete_category(category_id)
        if not deleted:
            raise HTTPException(status_code=404, detail="Category not found")
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
