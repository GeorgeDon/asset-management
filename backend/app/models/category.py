from datetime import datetime
from typing import Optional
from uuid import UUID
from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class Category(Base):
    __tablename__ = "categories"

    id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=UUID)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    code: Mapped[str] = mapped_column(String(30), nullable=False)
    parent_id: Mapped[Optional[UUID]] = mapped_column(PG_UUID(as_uuid=True), ForeignKey("categories.id"), nullable=True)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    depreciation_method: Mapped[str] = mapped_column(String(20), default="straight_line")
    default_useful_life: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    icon: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    color: Mapped[Optional[str]] = mapped_column(String(7), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    parent: Mapped[Optional["Category"]] = relationship("Category", remote_side=[id], back_populates="children")
    children: Mapped[list["Category"]] = relationship("Category", back_populates="parent")
    assets: Mapped[list["Asset"]] = relationship("Asset", back_populates="category")
    models: Mapped[list["Model"]] = relationship("Model", back_populates="category")
    closure_ancestors: Mapped[list["CategoryClosure"]] = relationship(
        "CategoryClosure", foreign_keys="CategoryClosure.descendant_id", back_populates="descendant"
    )
    closure_descendants: Mapped[list["CategoryClosure"]] = relationship(
        "CategoryClosure", foreign_keys="CategoryClosure.ancestor_id", back_populates="ancestor"
    )


class CategoryClosure(Base):
    __tablename__ = "category_closure"

    ancestor_id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True), ForeignKey("categories.id", ondelete="CASCADE"), primary_key=True
    )
    descendant_id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True), ForeignKey("categories.id", ondelete="CASCADE"), primary_key=True
    )
    depth: Mapped[int] = mapped_column(Integer, nullable=False, default=0)

    ancestor: Mapped["Category"] = relationship("Category", foreign_keys=[ancestor_id], back_populates="closure_descendants")
    descendant: Mapped["Category"] = relationship("Category", foreign_keys=[descendant_id], back_populates="closure_ancestors")
