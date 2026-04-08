from pydantic import BaseModel, ConfigDict, Field
from typing import Optional
from uuid import UUID
from datetime import date, datetime


class AssetAssignmentBase(BaseModel):
    asset_id: UUID
    assigned_to: UUID
    assigned_by: Optional[UUID] = None
    expected_return_date: Optional[date] = None
    actual_return_date: Optional[date] = None
    return_note: Optional[str] = None
    status: str = "active"
    purpose: Optional[str] = Field(None, max_length=100)
    location_id: Optional[UUID] = None


class AssetAssignmentCreate(AssetAssignmentBase):
    pass


class AssetAssignmentUpdate(BaseModel):
    expected_return_date: Optional[date] = None
    actual_return_date: Optional[date] = None
    return_note: Optional[str] = None
    status: Optional[str] = None
    purpose: Optional[str] = Field(None, max_length=100)
    location_id: Optional[UUID] = None


class AssetAssignmentResponse(AssetAssignmentBase):
    model_config = ConfigDict(from_attributes=True)
    
    id: UUID
    assigned_at: datetime
    created_at: datetime
    updated_at: datetime
