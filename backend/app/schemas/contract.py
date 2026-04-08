from pydantic import BaseModel, ConfigDict, Field
from typing import Any, Optional, Dict
from uuid import UUID
from decimal import Decimal
from datetime import date, datetime


class ContractBase(BaseModel):
    contract_number: str = Field(..., max_length=50)
    name: str = Field(..., max_length=255)
    contract_type: str = Field(..., max_length=30)
    supplier_id: Optional[UUID] = None
    customer_id: Optional[UUID] = None
    start_date: date
    end_date: date
    value: Optional[Decimal] = None
    currency: str = "CNY"
    payment_terms: Optional[str] = Field(None, max_length=100)
    status: str = "active"
    auto_renewal: bool = False
    renewal_notice_days: int = 30
    document_url: Optional[str] = Field(None, max_length=500)
    description: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None


class ContractCreate(ContractBase):
    created_by: Optional[UUID] = None


class ContractUpdate(BaseModel):
    contract_number: Optional[str] = Field(None, max_length=50)
    name: Optional[str] = Field(None, max_length=255)
    contract_type: Optional[str] = Field(None, max_length=30)
    supplier_id: Optional[UUID] = None
    customer_id: Optional[UUID] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    value: Optional[Decimal] = None
    currency: Optional[str] = None
    payment_terms: Optional[str] = Field(None, max_length=100)
    status: Optional[str] = None
    auto_renewal: Optional[bool] = None
    renewal_notice_days: Optional[int] = None
    document_url: Optional[str] = Field(None, max_length=500)
    description: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None
    
    updated_by: Optional[UUID] = None


class ContractResponse(ContractBase):
    model_config = ConfigDict(from_attributes=True)
    
    id: UUID
    created_by: Optional[UUID] = None
    created_at: datetime
    updated_by: Optional[UUID] = None
    updated_at: datetime


class ContractAssetBase(BaseModel):
    contract_id: UUID
    asset_id: UUID
    coverage_start: Optional[date] = None
    coverage_end: Optional[date] = None
    coverage_details: Optional[Dict[str, Any]] = None


class ContractAssetCreate(ContractAssetBase):
    pass


class ContractAssetResponse(ContractAssetBase):
    model_config = ConfigDict(from_attributes=True)
    
    created_at: datetime


class LicenseBase(BaseModel):
    license_key: str = Field(..., max_length=255)
    name: str = Field(..., max_length=255)
    license_type: str = Field(..., max_length=50)
    vendor: Optional[str] = Field(None, max_length=255)
    supplier_id: Optional[UUID] = None
    assigned_to: Optional[UUID] = None
    max_activations: Optional[int] = None
    current_activations: int = 0
    purchase_date: Optional[date] = None
    expiration_date: Optional[date] = None
    cost: Optional[Decimal] = None
    currency: str = "CNY"
    status: str = "active"
    metadata: Optional[Dict[str, Any]] = None
    notes: Optional[str] = None


class LicenseCreate(LicenseBase):
    created_by: Optional[UUID] = None


class LicenseUpdate(BaseModel):
    license_key: Optional[str] = Field(None, max_length=255)
    name: Optional[str] = Field(None, max_length=255)
    license_type: Optional[str] = Field(None, max_length=50)
    vendor: Optional[str] = Field(None, max_length=255)
    supplier_id: Optional[UUID] = None
    assigned_to: Optional[UUID] = None
    max_activations: Optional[int] = None
    current_activations: Optional[int] = None
    purchase_date: Optional[date] = None
    expiration_date: Optional[date] = None
    cost: Optional[Decimal] = None
    currency: Optional[str] = None
    status: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None
    notes: Optional[str] = None
    
    updated_by: Optional[UUID] = None


class LicenseResponse(LicenseBase):
    model_config = ConfigDict(from_attributes=True)
    
    id: UUID
    created_by: Optional[UUID] = None
    created_at: datetime
    updated_by: Optional[UUID] = None
    updated_at: datetime
