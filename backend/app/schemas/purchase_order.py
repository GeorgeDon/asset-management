from pydantic import BaseModel, ConfigDict, Field
from typing import Optional
from uuid import UUID
from decimal import Decimal
from datetime import date, datetime


class PurchaseOrderBase(BaseModel):
    order_number: str = Field(..., max_length=50)
    supplier_id: UUID
    order_date: date
    expected_date: Optional[date] = None
    received_date: Optional[date] = None
    total_amount: Optional[Decimal] = None
    currency: str = "CNY"
    status: str = "pending"
    payment_status: str = "unpaid"
    shipping_address: Optional[str] = None
    billing_address: Optional[str] = None
    notes: Optional[str] = None


class PurchaseOrderCreate(PurchaseOrderBase):
    created_by: Optional[UUID] = None


class PurchaseOrderUpdate(BaseModel):
    order_number: Optional[str] = Field(None, max_length=50)
    supplier_id: Optional[UUID] = None
    order_date: Optional[date] = None
    expected_date: Optional[date] = None
    received_date: Optional[date] = None
    total_amount: Optional[Decimal] = None
    currency: Optional[str] = None
    status: Optional[str] = None
    payment_status: Optional[str] = None
    shipping_address: Optional[str] = None
    billing_address: Optional[str] = None
    notes: Optional[str] = None
    
    updated_by: Optional[UUID] = None


class PurchaseOrderResponse(PurchaseOrderBase):
    model_config = ConfigDict(from_attributes=True)
    
    id: UUID
    created_by: Optional[UUID] = None
    created_at: datetime
    updated_by: Optional[UUID] = None
    updated_at: datetime


class PurchaseOrderItemBase(BaseModel):
    purchase_order_id: UUID
    asset_id: Optional[UUID] = None
    category_id: Optional[UUID] = None
    description: str = Field(..., max_length=255)
    quantity: int = 1
    unit_price: Decimal
    total_price: Decimal
    received_quantity: int = 0


class PurchaseOrderItemCreate(PurchaseOrderItemBase):
    pass


class PurchaseOrderItemUpdate(BaseModel):
    asset_id: Optional[UUID] = None
    category_id: Optional[UUID] = None
    description: Optional[str] = Field(None, max_length=255)
    quantity: Optional[int] = None
    unit_price: Optional[Decimal] = None
    total_price: Optional[Decimal] = None
    received_quantity: Optional[int] = None


class PurchaseOrderItemResponse(PurchaseOrderItemBase):
    model_config = ConfigDict(from_attributes=True)
    
    id: UUID
    created_at: datetime
