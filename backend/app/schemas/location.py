from pydantic import BaseModel, ConfigDict, Field
from typing import Optional
from uuid import UUID
from decimal import Decimal


class LocationBase(BaseModel):
    name: str = Field(..., max_length=255)
    code: str = Field(..., max_length=30)
    parent_id: Optional[UUID] = None
    location_type: str = Field(..., max_length=30)
    address_line1: Optional[str] = Field(None, max_length=255)
    address_line2: Optional[str] = Field(None, max_length=255)
    city: Optional[str] = Field(None, max_length=100)
    state: Optional[str] = Field(None, max_length=100)
    postal_code: Optional[str] = Field(None, max_length=20)
    country: str = "中国"
    latitude: Optional[Decimal] = None
    longitude: Optional[Decimal] = None
    capacity: Optional[int] = None
    is_active: bool = True


class LocationCreate(LocationBase):
    pass


class LocationUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=255)
    code: Optional[str] = Field(None, max_length=30)
    parent_id: Optional[UUID] = None
    location_type: Optional[str] = Field(None, max_length=30)
    address_line1: Optional[str] = Field(None, max_length=255)
    address_line2: Optional[str] = Field(None, max_length=255)
    city: Optional[str] = Field(None, max_length=100)
    state: Optional[str] = Field(None, max_length=100)
    postal_code: Optional[str] = Field(None, max_length=20)
    country: Optional[str] = None
    latitude: Optional[Decimal] = None
    longitude: Optional[Decimal] = None
    capacity: Optional[int] = None
    is_active: Optional[bool] = None


class LocationResponse(LocationBase):
    model_config = ConfigDict(from_attributes=True)
    
    id: UUID
    created_at: str
    updated_at: str


class LocationClosureBase(BaseModel):
    ancestor_id: UUID
    descendant_id: UUID
    depth: int


class LocationClosureResponse(LocationClosureBase):
    model_config = ConfigDict(from_attributes=True)


class LocationTreeResponse(LocationBase):
    model_config = ConfigDict(from_attributes=True)
    
    id: UUID
    asset_count: int = 0
    children: list["LocationTreeResponse"] = []
    created_at: str
    updated_at: str
