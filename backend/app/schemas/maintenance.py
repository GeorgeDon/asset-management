from pydantic import BaseModel, ConfigDict, Field
from typing import Optional
from uuid import UUID
from decimal import Decimal
from datetime import date, datetime


class MaintenanceRecordBase(BaseModel):
    asset_id: UUID
    maintenance_type: str = Field(..., max_length=30)
    title: str = Field(..., max_length=255)
    description: Optional[str] = None
    performed_by: Optional[UUID] = None
    external_vendor: Optional[str] = Field(None, max_length=255)
    scheduled_date: Optional[date] = None
    performed_date: Optional[date] = None
    completed_date: Optional[date] = None
    cost: Optional[Decimal] = None
    currency: str = "CNY"
    status: str = "scheduled"
    result: Optional[str] = None
    next_maintenance_date: Optional[date] = None
    warranty_impact: bool = False


class MaintenanceRecordCreate(MaintenanceRecordBase):
    pass


class MaintenanceRecordUpdate(BaseModel):
    maintenance_type: Optional[str] = Field(None, max_length=30)
    title: Optional[str] = Field(None, max_length=255)
    description: Optional[str] = None
    performed_by: Optional[UUID] = None
    external_vendor: Optional[str] = Field(None, max_length=255)
    scheduled_date: Optional[date] = None
    performed_date: Optional[date] = None
    completed_date: Optional[date] = None
    cost: Optional[Decimal] = None
    currency: Optional[str] = None
    status: Optional[str] = None
    result: Optional[str] = None
    next_maintenance_date: Optional[date] = None
    warranty_impact: Optional[bool] = None


class MaintenanceRecordResponse(MaintenanceRecordBase):
    model_config = ConfigDict(from_attributes=True)
    
    id: UUID
    created_at: datetime
    updated_at: datetime
