from pydantic import BaseModel, ConfigDict, Field
from typing import Any, Optional, Dict, List
from uuid import UUID
from decimal import Decimal
from datetime import date, datetime


class AssetBase(BaseModel):
    asset_code: str = Field(..., max_length=50)
    name: str = Field(..., max_length=255)
    description: Optional[str] = None
    status: str = "active"
    
    category_id: UUID
    model_id: Optional[UUID] = None
    
    location_id: Optional[UUID] = None
    custom_location: Optional[str] = Field(None, max_length=255)
    
    purchase_price: Optional[Decimal] = None
    current_value: Optional[Decimal] = None
    currency: str = "CNY"
    depreciation_method: str = "straight_line"
    useful_life_years: Optional[int] = None
    salvage_value: Decimal = Decimal("0")
    
    purchase_date: Optional[date] = None
    warranty_start: Optional[date] = None
    warranty_end: Optional[date] = None
    depreciation_start_date: Optional[date] = None
    disposal_date: Optional[date] = None
    disposal_method: Optional[str] = Field(None, max_length=50)
    disposal_value: Optional[Decimal] = None
    
    supplier_id: Optional[UUID] = None
    manufacturer_id: Optional[UUID] = None
    serial_number: Optional[str] = Field(None, max_length=100)
    batch_number: Optional[str] = Field(None, max_length=100)
    
    assigned_to: Optional[UUID] = None
    
    notes: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None


class AssetCreate(AssetBase):
    created_by: Optional[UUID] = None


class AssetUpdate(BaseModel):
    asset_code: Optional[str] = Field(None, max_length=50)
    name: Optional[str] = Field(None, max_length=255)
    description: Optional[str] = None
    status: Optional[str] = None
    
    category_id: Optional[UUID] = None
    model_id: Optional[UUID] = None
    
    location_id: Optional[UUID] = None
    custom_location: Optional[str] = Field(None, max_length=255)
    
    purchase_price: Optional[Decimal] = None
    current_value: Optional[Decimal] = None
    currency: Optional[str] = None
    depreciation_method: Optional[str] = None
    useful_life_years: Optional[int] = None
    salvage_value: Optional[Decimal] = None
    
    purchase_date: Optional[date] = None
    warranty_start: Optional[date] = None
    warranty_end: Optional[date] = None
    depreciation_start_date: Optional[date] = None
    disposal_date: Optional[date] = None
    disposal_method: Optional[str] = Field(None, max_length=50)
    disposal_value: Optional[Decimal] = None
    
    supplier_id: Optional[UUID] = None
    manufacturer_id: Optional[UUID] = None
    serial_number: Optional[str] = Field(None, max_length=100)
    batch_number: Optional[str] = Field(None, max_length=100)
    
    assigned_to: Optional[UUID] = None
    
    notes: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None
    
    updated_by: Optional[UUID] = None


class AssetResponse(AssetBase):
    model_config = ConfigDict(from_attributes=True)
    
    id: UUID
    created_by: Optional[UUID] = None
    created_at: datetime
    updated_by: Optional[UUID] = None
    updated_at: datetime


class AssetListResponse(BaseModel):
    data: list[AssetResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class AssetFilterParams(BaseModel):
    search: Optional[str] = None
    status: Optional[List[str]] = None
    category_id: Optional[UUID] = None
    location_id: Optional[UUID] = None
    assigned_to: Optional[UUID] = None
    purchase_date_from: Optional[date] = None
    purchase_date_to: Optional[date] = None
    sort_by: Optional[str] = None
    sort_order: str = "asc"


class AssetBulkCreate(BaseModel):
    assets: List[AssetCreate]


class AssetMetadataBase(BaseModel):
    asset_id: UUID
    key: str = Field(..., max_length=100)
    value: Optional[Dict[str, Any]] = None
    value_type: Optional[str] = Field(None, max_length=20)


class AssetMetadataCreate(AssetMetadataBase):
    pass


class AssetMetadataUpdate(BaseModel):
    key: Optional[str] = Field(None, max_length=100)
    value: Optional[Dict[str, Any]] = None
    value_type: Optional[str] = Field(None, max_length=20)


class AssetMetadataResponse(AssetMetadataBase):
    model_config = ConfigDict(from_attributes=True)
    
    id: UUID
    created_at: datetime
    updated_at: datetime


class ModelBase(BaseModel):
    name: str = Field(..., max_length=255)
    model_number: Optional[str] = Field(None, max_length=100)
    manufacturer_id: UUID
    category_id: UUID
    specifications: Optional[Dict[str, Any]] = None
    datasheet_url: Optional[str] = Field(None, max_length=500)
    image_url: Optional[str] = Field(None, max_length=500)
    is_active: bool = True


class ModelCreate(ModelBase):
    pass


class ModelUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=255)
    model_number: Optional[str] = Field(None, max_length=100)
    manufacturer_id: Optional[UUID] = None
    category_id: Optional[UUID] = None
    specifications: Optional[Dict[str, Any]] = None
    datasheet_url: Optional[str] = Field(None, max_length=500)
    image_url: Optional[str] = Field(None, max_length=500)
    is_active: Optional[bool] = None


class ModelResponse(ModelBase):
    model_config = ConfigDict(from_attributes=True)
    
    id: UUID
    created_at: datetime
    updated_at: datetime
