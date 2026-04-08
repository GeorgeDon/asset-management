from uuid import UUID
from sqlalchemy import select, func, delete
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional
from app.models.location import Location, LocationClosure
from app.schemas.location import LocationCreate, LocationUpdate, LocationResponse, LocationTreeResponse


class LocationService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_locations(self, parent_id: Optional[UUID] = None, include_inactive: bool = False) -> list[Location]:
        query = select(Location)
        if parent_id is not None:
            query = query.where(Location.parent_id == parent_id)
        else:
            query = query.where(Location.parent_id.is_(None))
        if not include_inactive:
            query = query.where(Location.is_active == True)
        query = query.order_by(Location.name)
        result = await self.db.execute(query)
        return list(result.scalars().all())

    async def get_location_tree(self) -> list[LocationTreeResponse]:
        query = select(Location).where(Location.parent_id.is_(None)).order_by(Location.name)
        result = await self.db.execute(query)
        root_locations = list(result.scalars().all())
        return [await self._build_location_tree(loc) for loc in root_locations]

    async def _build_location_tree(self, location: Location) -> LocationTreeResponse:
        query = select(Location).where(Location.parent_id == location.id).order_by(Location.name)
        result = await self.db.execute(query)
        children = list(result.scalars().all())
        
        asset_count_query = select(func.count()).select_from(LocationClosure).where(
            LocationClosure.ancestor_id == location.id
        )
        asset_count_result = await self.db.execute(asset_count_query)
        asset_count = asset_count_result.scalar() or 0
        
        return LocationTreeResponse(
            id=location.id,
            name=location.name,
            code=location.code,
            parent_id=location.parent_id,
            location_type=location.location_type,
            address_line1=location.address_line1,
            address_line2=location.address_line2,
            city=location.city,
            state=location.state,
            postal_code=location.postal_code,
            country=location.country,
            latitude=location.latitude,
            longitude=location.longitude,
            capacity=location.capacity,
            is_active=location.is_active,
            asset_count=asset_count,
            children=[await self._build_location_tree(child) for child in children],
            created_at=location.created_at.isoformat() if location.created_at else "",
            updated_at=location.updated_at.isoformat() if location.updated_at else "",
        )

    async def get_location_by_id(self, location_id: UUID) -> Optional[Location]:
        query = select(Location).where(Location.id == location_id)
        result = await self.db.execute(query)
        return result.scalar_one_or_none()

    async def create_location(self, data: LocationCreate) -> Location:
        location = Location(
            name=data.name,
            code=data.code,
            parent_id=data.parent_id,
            location_type=data.location_type,
            address_line1=data.address_line1,
            address_line2=data.address_line2,
            city=data.city,
            state=data.state,
            postal_code=data.postal_code,
            country=data.country,
            latitude=data.latitude,
            longitude=data.longitude,
            capacity=data.capacity,
            is_active=data.is_active,
        )
        self.db.add(location)
        await self.db.flush()
        
        await self._update_closure_table(location.id, location.parent_id)
        
        await self.db.commit()
        await self.db.refresh(location)
        return location

    async def _update_closure_table(self, location_id: UUID, parent_id: UUID | None):
        await self.db.execute(
            delete(LocationClosure).where(LocationClosure.descendant_id == location_id)
        )
        
        await self.db.execute(
            LocationClosure.__table__.insert().values(
                ancestor_id=location_id,
                descendant_id=location_id,
                depth=0
            )
        )
        
        if parent_id:
            ancestor_query = select(LocationClosure).where(LocationClosure.descendant_id == parent_id)
            ancestor_result = await self.db.execute(ancestor_query)
            ancestors = list(ancestor_result.scalars().all())
            
            for ancestor in ancestors:
                await self.db.execute(
                    LocationClosure.__table__.insert().values(
                        ancestor_id=ancestor.ancestor_id,
                        descendant_id=location_id,
                        depth=ancestor.depth + 1
                    )
                )

    async def update_location(self, location_id: UUID, data: LocationUpdate) -> Optional[Location]:
        location = await self.get_location_by_id(location_id)
        if not location:
            return None
        
        old_parent_id = location.parent_id
        
        update_data = data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(location, field, value)
        
        await self.db.flush()
        
        if data.parent_id is not None and data.parent_id != old_parent_id:
            await self._update_closure_table(location_id, data.parent_id)
            await self._rebuild_descendant_closures(location_id)
        
        await self.db.commit()
        await self.db.refresh(location)
        return location

    async def _rebuild_descendant_closures(self, location_id: UUID):
        query = select(LocationClosure).where(LocationClosure.ancestor_id == location_id)
        result = await self.db.execute(query)
        ancestors = list(result.scalars().all())
        
        for ancestor in ancestors:
            if ancestor.depth > 0:
                continue
            
            child_query = select(Location).where(Location.parent_id == ancestor.descendant_id)
            child_result = await self.db.execute(child_query)
            children = list(child_result.scalars().all())
            
            for child in children:
                await self.db.execute(
                    delete(LocationClosure).where(
                        LocationClosure.descendant_id == child.id,
                        LocationClosure.ancestor_id.in_([a.ancestor_id for a in ancestors])
                    )
                )
                
                for ancestor in ancestors:
                    await self.db.execute(
                        LocationClosure.__table__.insert().values(
                            ancestor_id=ancestor.ancestor_id,
                            descendant_id=child.id,
                            depth=ancestor.depth + 1
                        )
                    )
                
                await self._rebuild_descendant_closures(child.id)

    async def delete_location(self, location_id: UUID) -> bool:
        location = await self.get_location_by_id(location_id)
        if not location:
            return False
        
        asset_query = select(func.count()).select_from(LocationClosure).where(
            LocationClosure.ancestor_id == location_id
        )
        asset_result = await self.db.execute(asset_query)
        asset_count = asset_result.scalar() or 0
        
        if asset_count > 0:
            raise ValueError(f"Cannot delete location with {asset_count} associated assets")
        
        await self.db.execute(
            delete(LocationClosure).where(
                (LocationClosure.ancestor_id == location_id) |
                (LocationClosure.descendant_id == location_id)
            )
        )
        
        await self.db.delete(location)
        await self.db.commit()
        return True

    async def get_descendant_ids(self, location_id: UUID) -> list[UUID]:
        query = select(LocationClosure.descendant_id).where(
            LocationClosure.ancestor_id == location_id,
            LocationClosure.depth > 0
        )
        result = await self.db.execute(query)
        return list(result.scalars().all())
