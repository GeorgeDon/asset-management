from fastapi import APIRouter, Depends, HTTPException, Query
from uuid import UUID
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.services.location_service import LocationService
from app.schemas.location import (
    LocationCreate,
    LocationUpdate,
    LocationResponse,
    LocationTreeResponse,
)

router = APIRouter(prefix="/locations", tags=["Locations"])


@router.get("/", response_model=list[LocationResponse])
async def list_locations(
    parent_id: Optional[UUID] = Query(None, description="Filter by parent ID"),
    include_inactive: bool = Query(False, description="Include inactive locations"),
    db: AsyncSession = Depends(get_db),
):
    service = LocationService(db)
    locations = await service.get_locations(parent_id=parent_id, include_inactive=include_inactive)
    return [
        LocationResponse(
            id=loc.id,
            name=loc.name,
            code=loc.code,
            parent_id=loc.parent_id,
            location_type=loc.location_type,
            address_line1=loc.address_line1,
            address_line2=loc.address_line2,
            city=loc.city,
            state=loc.state,
            postal_code=loc.postal_code,
            country=loc.country,
            latitude=loc.latitude,
            longitude=loc.longitude,
            capacity=loc.capacity,
            is_active=loc.is_active,
            created_at=loc.created_at.isoformat() if loc.created_at else "",
            updated_at=loc.updated_at.isoformat() if loc.updated_at else "",
        )
        for loc in locations
    ]


@router.get("/tree", response_model=list[LocationTreeResponse])
async def get_location_tree(db: AsyncSession = Depends(get_db)):
    service = LocationService(db)
    return await service.get_location_tree()


@router.get("/{location_id}", response_model=LocationResponse)
async def get_location(location_id: UUID, db: AsyncSession = Depends(get_db)):
    service = LocationService(db)
    location = await service.get_location_by_id(location_id)
    if not location:
        raise HTTPException(status_code=404, detail="Location not found")
    return LocationResponse(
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
        created_at=location.created_at.isoformat() if location.created_at else "",
        updated_at=location.updated_at.isoformat() if location.updated_at else "",
    )


@router.post("/", response_model=LocationResponse, status_code=201)
async def create_location(data: LocationCreate, db: AsyncSession = Depends(get_db)):
    service = LocationService(db)
    location = await service.create_location(data)
    return LocationResponse(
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
        created_at=location.created_at.isoformat() if location.created_at else "",
        updated_at=location.updated_at.isoformat() if location.updated_at else "",
    )


@router.put("/{location_id}", response_model=LocationResponse)
async def update_location(
    location_id: UUID,
    data: LocationUpdate,
    db: AsyncSession = Depends(get_db),
):
    service = LocationService(db)
    location = await service.update_location(location_id, data)
    if not location:
        raise HTTPException(status_code=404, detail="Location not found")
    return LocationResponse(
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
        created_at=location.created_at.isoformat() if location.created_at else "",
        updated_at=location.updated_at.isoformat() if location.updated_at else "",
    )


@router.delete("/{location_id}", status_code=204)
async def delete_location(location_id: UUID, db: AsyncSession = Depends(get_db)):
    service = LocationService(db)
    try:
        deleted = await service.delete_location(location_id)
        if not deleted:
            raise HTTPException(status_code=404, detail="Location not found")
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
