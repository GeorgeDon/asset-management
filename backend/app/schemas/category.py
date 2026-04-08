from pydantic import BaseModel, ConfigDict, Field
from typing import Generic, TypeVar, Optional, List
from uuid import UUID

T = TypeVar("T")


class PaginationParams(BaseModel):
    page: int = Field(1, ge=1)
    page_size: int = Field(20, ge=1, le=100)


class PaginatedResponse(BaseModel, Generic[T]):
    items: List[T]
    total: int
    page: int
    page_size: int
    total_pages: int


class CategoryBase(BaseModel):
    name: str = Field(..., max_length=100)
    code: str = Field(..., max_length=30)
    parent_id: Optional[UUID] = None
    description: Optional[str] = None
    depreciation_method: str = "straight_line"
    default_useful_life: Optional[int] = None
    icon: Optional[str] = Field(None, max_length=50)
    color: Optional[str] = Field(None, max_length=7)
    is_active: bool = True


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=100)
    code: Optional[str] = Field(None, max_length=30)
    parent_id: Optional[UUID] = None
    description: Optional[str] = None
    depreciation_method: Optional[str] = None
    default_useful_life: Optional[int] = None
    icon: Optional[str] = Field(None, max_length=50)
    color: Optional[str] = Field(None, max_length=7)
    is_active: Optional[bool] = None


class CategoryResponse(CategoryBase):
    model_config = ConfigDict(from_attributes=True)
    
    id: UUID
    created_at: str
    updated_at: str


class CategoryClosureBase(BaseModel):
    ancestor_id: UUID
    descendant_id: UUID
    depth: int


class CategoryClosureResponse(CategoryClosureBase):
    model_config = ConfigDict(from_attributes=True)


class CategoryTreeResponse(CategoryBase):
    model_config = ConfigDict(from_attributes=True)
    
    id: UUID
    asset_count: int = 0
    children: list["CategoryTreeResponse"] = []
    created_at: str
    updated_at: str
