from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID
from typing import Optional
import csv
import io
from datetime import date

from app.core.database import get_db
from app.services.asset_service import AssetService
from app.schemas.asset import (
    AssetCreate,
    AssetUpdate,
    AssetResponse,
    AssetListResponse,
    AssetBulkCreate,
)

router = APIRouter(prefix="/assets", tags=["Assets"])


@router.get("/", response_model=AssetListResponse)
async def list_assets(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    status: Optional[str] = None,
    category_id: Optional[UUID] = None,
    location_id: Optional[UUID] = None,
    assigned_to: Optional[UUID] = None,
    purchase_date_from: Optional[date] = None,
    purchase_date_to: Optional[date] = None,
    sort_by: Optional[str] = None,
    sort_order: str = Query("asc", regex="^(asc|desc)$"),
    db: AsyncSession = Depends(get_db),
):
    status_list = status.split(",") if status else None
    skip = (page - 1) * page_size
    
    service = AssetService(db)
    result = await service.get_assets(
        skip=skip,
        limit=page_size,
        search=search,
        status=status_list,
        category_id=category_id,
        location_id=location_id,
        assigned_to=assigned_to,
        purchase_date_from=purchase_date_from,
        purchase_date_to=purchase_date_to,
        sort_by=sort_by,
        sort_order=sort_order,
    )
    
    total = result["total"]
    total_pages = (total + page_size - 1) // page_size
    
    return AssetListResponse(
        data=result["data"],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.post("/", response_model=AssetResponse, status_code=201)
async def create_asset(
    asset_data: AssetCreate,
    db: AsyncSession = Depends(get_db),
):
    service = AssetService(db)
    asset = await service.create_asset(asset_data)
    return asset


@router.get("/export")
async def export_assets(
    search: Optional[str] = None,
    status: Optional[str] = None,
    category_id: Optional[UUID] = None,
    location_id: Optional[UUID] = None,
    db: AsyncSession = Depends(get_db),
):
    status_list = status.split(",") if status else None
    
    service = AssetService(db)
    assets = await service.export_assets(
        search=search,
        status=status_list,
        category_id=category_id,
        location_id=location_id,
    )
    
    output = io.StringIO()
    writer = csv.writer(output)
    
    writer.writerow([
        "ID", "Asset Code", "Name", "Description", "Status",
        "Category", "Location", "Purchase Date", "Purchase Price",
        "Current Value", "Serial Number", "Assigned To", "Created At", "Updated At"
    ])
    
    for asset in assets:
        writer.writerow([
            str(asset.id),
            asset.asset_code,
            asset.name,
            asset.description or "",
            asset.status,
            str(asset.category_id) if asset.category_id else "",
            str(asset.location_id) if asset.location_id else "",
            str(asset.purchase_date) if asset.purchase_date else "",
            str(asset.purchase_price) if asset.purchase_price else "",
            str(asset.current_value) if asset.current_value else "",
            asset.serial_number or "",
            str(asset.assigned_to) if asset.assigned_to else "",
            str(asset.created_at),
            str(asset.updated_at),
        ])
    
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=assets.csv"},
    )


@router.get("/{asset_id}", response_model=AssetResponse)
async def get_asset(
    asset_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    service = AssetService(db)
    asset = await service.get_asset(asset_id)
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")
    return asset


@router.put("/{asset_id}", response_model=AssetResponse)
async def update_asset(
    asset_id: UUID,
    asset_data: AssetUpdate,
    db: AsyncSession = Depends(get_db),
):
    service = AssetService(db)
    asset = await service.update_asset(asset_id, asset_data)
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")
    return asset


@router.delete("/{asset_id}", status_code=204)
async def delete_asset(
    asset_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    service = AssetService(db)
    deleted = await service.delete_asset(asset_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Asset not found")


@router.post("/bulk", response_model=list[AssetResponse], status_code=201)
async def bulk_create_assets(
    bulk_data: AssetBulkCreate,
    db: AsyncSession = Depends(get_db),
):
    service = AssetService(db)
    assets = await service.bulk_create_assets(bulk_data.assets)
    return assets
