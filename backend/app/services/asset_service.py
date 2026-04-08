from datetime import datetime
from decimal import Decimal
from typing import Any, Optional
from uuid import UUID
from sqlalchemy import Date, DateTime, ForeignKey, Numeric, String, Text, select, func
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.asset import Asset
from app.schemas.asset import AssetCreate, AssetUpdate


class AssetService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_assets(
        self,
        skip: int = 0,
        limit: int = 20,
        search: Optional[str] = None,
        status: Optional[list[str]] = None,
        category_id: Optional[UUID] = None,
        location_id: Optional[UUID] = None,
        assigned_to: Optional[UUID] = None,
        purchase_date_from: Optional[datetime] = None,
        purchase_date_to: Optional[datetime] = None,
        sort_by: Optional[str] = None,
        sort_order: str = "asc",
    ):
        query = select(Asset)
        count_query = select(func.count(Asset.id))

        if search:
            search_filter = f"%{search}%"
            query = query.where(
                (Asset.name.ilike(search_filter)) | (Asset.asset_code.ilike(search_filter))
            )
            count_query = count_query.where(
                (Asset.name.ilike(search_filter)) | (Asset.asset_code.ilike(search_filter))
            )

        if status:
            query = query.where(Asset.status.in_(status))
            count_query = count_query.where(Asset.status.in_(status))

        if category_id:
            query = query.where(Asset.category_id == category_id)
            count_query = count_query.where(Asset.category_id == category_id)

        if location_id:
            query = query.where(Asset.location_id == location_id)
            count_query = count_query.where(Asset.location_id == location_id)

        if assigned_to:
            query = query.where(Asset.assigned_to == assigned_to)
            count_query = count_query.where(Asset.assigned_to == assigned_to)

        if purchase_date_from:
            query = query.where(Asset.purchase_date >= purchase_date_from)
            count_query = count_query.where(Asset.purchase_date >= purchase_date_from)

        if purchase_date_to:
            query = query.where(Asset.purchase_date <= purchase_date_to)
            count_query = count_query.where(Asset.purchase_date <= purchase_date_to)

        if sort_by:
            sort_column = getattr(Asset, sort_by, Asset.created_at)
            if sort_order == "desc":
                query = query.order_by(sort_column.desc())
            else:
                query = query.order_by(sort_column.asc())
        else:
            query = query.order_by(Asset.created_at.desc())

        query = query.offset(skip).limit(limit)
        
        result = await self.db.execute(query)
        assets = result.scalars().all()
        
        count_result = await self.db.execute(count_query)
        total = count_result.scalar()

        return {"data": assets, "total": total}

    async def get_asset(self, asset_id: UUID) -> Optional[Asset]:
        result = await self.db.execute(select(Asset).where(Asset.id == asset_id))
        return result.scalar_one_or_none()

    async def create_asset(self, asset_data: AssetCreate) -> Asset:
        asset = Asset(**asset_data.model_dump())
        self.db.add(asset)
        await self.db.commit()
        await self.db.refresh(asset)
        return asset

    async def update_asset(self, asset_id: UUID, asset_data: AssetUpdate) -> Optional[Asset]:
        asset = await self.get_asset(asset_id)
        if not asset:
            return None
        
        update_data = asset_data.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            if hasattr(asset, key):
                setattr(asset, key, value)
        
        asset.updated_at = datetime.utcnow()
        await self.db.commit()
        await self.db.refresh(asset)
        return asset

    async def delete_asset(self, asset_id: UUID) -> bool:
        asset = await self.get_asset(asset_id)
        if not asset:
            return False
        
        await self.db.delete(asset)
        await self.db.commit()
        return True

    async def bulk_create_assets(self, assets_data: list[AssetCreate]) -> list[Asset]:
        assets = [Asset(**asset.model_dump()) for asset in assets_data]
        self.db.add_all(assets)
        await self.db.commit()
        for asset in assets:
            await self.db.refresh(asset)
        return assets

    async def export_assets(
        self,
        search: Optional[str] = None,
        status: Optional[list[str]] = None,
        category_id: Optional[UUID] = None,
        location_id: Optional[UUID] = None,
    ) -> list[Asset]:
        query = select(Asset)

        if search:
            search_filter = f"%{search}%"
            query = query.where(
                (Asset.name.ilike(search_filter)) | (Asset.asset_code.ilike(search_filter))
            )

        if status:
            query = query.where(Asset.status.in_(status))

        if category_id:
            query = query.where(Asset.category_id == category_id)

        if location_id:
            query = query.where(Asset.location_id == location_id)

        query = query.order_by(Asset.created_at.desc())
        
        result = await self.db.execute(query)
        return result.scalars().all()
