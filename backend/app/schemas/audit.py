from pydantic import BaseModel, ConfigDict, Field
from typing import Any, Optional, Dict
from uuid import UUID
from datetime import datetime


class AssetHistoryBase(BaseModel):
    asset_id: UUID
    change_type: str = Field(..., max_length=30)
    field_name: Optional[str] = Field(None, max_length=50)
    old_value: Optional[str] = None
    new_value: Optional[str] = None
    changed_by: Optional[UUID] = None
    reason: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None
    ip_address: Optional[str] = Field(None, max_length=45)


class AssetHistoryCreate(AssetHistoryBase):
    pass


class AssetHistoryResponse(AssetHistoryBase):
    model_config = ConfigDict(from_attributes=True)
    
    id: UUID
    changed_at: datetime


class AuditLogBase(BaseModel):
    user_id: Optional[UUID] = None
    action: str = Field(..., max_length=50)
    resource_type: str = Field(..., max_length=50)
    resource_id: Optional[UUID] = None
    old_value: Optional[Dict[str, Any]] = None
    new_value: Optional[Dict[str, Any]] = None
    ip_address: Optional[str] = Field(None, max_length=45)
    user_agent: Optional[str] = Field(None, max_length=500)


class AuditLogCreate(AuditLogBase):
    pass


class AuditLogResponse(AuditLogBase):
    model_config = ConfigDict(from_attributes=True)
    
    id: UUID
    created_at: datetime
