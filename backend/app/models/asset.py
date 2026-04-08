from datetime import datetime
from decimal import Decimal
from typing import Any, Dict, Optional
from uuid import UUID
from sqlalchemy import Date, DateTime, ForeignKey, Numeric, String, Text
from sqlalchemy.dialects.postgresql import JSONB, UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class Asset(Base):
    __tablename__ = "assets"

    id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=UUID)
    asset_code: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    status: Mapped[str] = mapped_column(String(20), default="active")

    category_id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), ForeignKey("categories.id"), nullable=False)
    model_id: Mapped[Optional[UUID]] = mapped_column(PG_UUID(as_uuid=True), ForeignKey("models.id"), nullable=True)

    location_id: Mapped[Optional[UUID]] = mapped_column(PG_UUID(as_uuid=True), ForeignKey("locations.id"), nullable=True)
    custom_location: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)

    purchase_price: Mapped[Optional[Decimal]] = mapped_column(Numeric(15, 2), nullable=True)
    current_value: Mapped[Optional[Decimal]] = mapped_column(Numeric(15, 2), nullable=True)
    currency: Mapped[str] = mapped_column(String(3), default="CNY")
    depreciation_method: Mapped[str] = mapped_column(String(20), default="straight_line")
    useful_life_years: Mapped[Optional[int]] = mapped_column(nullable=True)
    salvage_value: Mapped[Decimal] = mapped_column(Numeric(15, 2), default=Decimal("0"))

    purchase_date: Mapped[Optional[datetime]] = mapped_column(Date, nullable=True)
    warranty_start: Mapped[Optional[datetime]] = mapped_column(Date, nullable=True)
    warranty_end: Mapped[Optional[datetime]] = mapped_column(Date, nullable=True)
    depreciation_start_date: Mapped[Optional[datetime]] = mapped_column(Date, nullable=True)
    disposal_date: Mapped[Optional[datetime]] = mapped_column(Date, nullable=True)
    disposal_method: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    disposal_value: Mapped[Optional[Decimal]] = mapped_column(Numeric(15, 2), nullable=True)

    supplier_id: Mapped[Optional[UUID]] = mapped_column(PG_UUID(as_uuid=True), ForeignKey("suppliers.id"), nullable=True)
    manufacturer_id: Mapped[Optional[UUID]] = mapped_column(PG_UUID(as_uuid=True), ForeignKey("manufacturers.id"), nullable=True)
    serial_number: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    batch_number: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)

    assigned_to: Mapped[Optional[UUID]] = mapped_column(PG_UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)

    created_by: Mapped[Optional[UUID]] = mapped_column(PG_UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_by: Mapped[Optional[UUID]] = mapped_column(PG_UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    extra_data: Mapped[Optional[Dict[str, Any]]] = mapped_column(JSONB, nullable=True)

    category: Mapped["Category"] = relationship("Category", back_populates="assets")
    model: Mapped[Optional["Model"]] = relationship("Model", back_populates="assets")
    location: Mapped[Optional["Location"]] = relationship("Location", back_populates="assets")
    supplier: Mapped[Optional["Supplier"]] = relationship("Supplier", back_populates="assets")
    manufacturer: Mapped[Optional["Manufacturer"]] = relationship("Manufacturer", back_populates="assets")
    assigned_to_user: Mapped[Optional["User"]] = relationship("User", foreign_keys=[assigned_to], back_populates="assigned_assets")
    creator: Mapped[Optional["User"]] = relationship("User", foreign_keys=[created_by])
    updater: Mapped[Optional["User"]] = relationship("User", foreign_keys=[updated_by])

    assignments: Mapped[list["AssetAssignment"]] = relationship("AssetAssignment", back_populates="asset")
    maintenance_records: Mapped[list["MaintenanceRecord"]] = relationship("MaintenanceRecord", back_populates="asset")
    history: Mapped[list["AssetHistory"]] = relationship("AssetHistory", back_populates="asset")
    metadata_records: Mapped[list["AssetMetadata"]] = relationship("AssetMetadata", back_populates="asset")


class AssetMetadata(Base):
    __tablename__ = "asset_metadata"

    id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=UUID)
    asset_id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), ForeignKey("assets.id", ondelete="CASCADE"), nullable=False)
    key: Mapped[str] = mapped_column(String(100), nullable=False)
    value: Mapped[Optional[Dict[str, Any]]] = mapped_column(JSONB, nullable=True)
    value_type: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    asset: Mapped["Asset"] = relationship("Asset", back_populates="metadata_records")


class Model(Base):
    __tablename__ = "models"

    id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=UUID)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    model_number: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    manufacturer_id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), ForeignKey("manufacturers.id"), nullable=False)
    category_id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), ForeignKey("categories.id"), nullable=False)
    specifications: Mapped[Optional[Dict[str, Any]]] = mapped_column(JSONB, nullable=True)
    datasheet_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    image_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    is_active: Mapped[bool] = mapped_column(default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    manufacturer: Mapped["Manufacturer"] = relationship("Manufacturer", back_populates="models")
    category: Mapped["Category"] = relationship("Category", back_populates="models")
    assets: Mapped[list["Asset"]] = relationship("Asset", back_populates="model")
