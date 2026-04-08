from pydantic import BaseModel, ConfigDict, EmailStr, Field
from datetime import datetime
from typing import Optional
from uuid import UUID


class UserBase(BaseModel):
    employee_id: str = Field(..., max_length=30)
    username: str = Field(..., max_length=50)
    email: EmailStr
    full_name: str = Field(..., max_length=100)
    phone: Optional[str] = Field(None, max_length=20)
    mobile: Optional[str] = Field(None, max_length=20)
    avatar_url: Optional[str] = Field(None, max_length=500)
    department: Optional[str] = Field(None, max_length=100)
    job_title: Optional[str] = Field(None, max_length=100)
    manager_id: Optional[UUID] = None
    location_id: Optional[UUID] = None
    is_active: bool = True


class UserCreate(UserBase):
    password: str
    is_system_admin: bool = False


class UserUpdate(BaseModel):
    employee_id: Optional[str] = Field(None, max_length=30)
    username: Optional[str] = Field(None, max_length=50)
    email: Optional[EmailStr] = None
    full_name: Optional[str] = Field(None, max_length=100)
    phone: Optional[str] = Field(None, max_length=20)
    mobile: Optional[str] = Field(None, max_length=20)
    avatar_url: Optional[str] = Field(None, max_length=500)
    department: Optional[str] = Field(None, max_length=100)
    job_title: Optional[str] = Field(None, max_length=100)
    manager_id: Optional[UUID] = None
    location_id: Optional[UUID] = None
    is_active: Optional[bool] = None


class UserResponse(UserBase):
    model_config = ConfigDict(from_attributes=True)
    
    id: UUID
    is_system_admin: bool
    last_login_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime


class RoleBase(BaseModel):
    name: str = Field(..., max_length=50)
    code: str = Field(..., max_length=30)
    description: Optional[str] = None


class RoleCreate(RoleBase):
    is_system_role: bool = False


class RoleUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=50)
    code: Optional[str] = Field(None, max_length=30)
    description: Optional[str] = None


class RoleResponse(RoleBase):
    model_config = ConfigDict(from_attributes=True)
    
    id: UUID
    is_system_role: bool
    created_at: datetime
    updated_at: datetime


class PermissionBase(BaseModel):
    name: str = Field(..., max_length=100)
    code: str = Field(..., max_length=50)
    resource: str = Field(..., max_length=50)
    action: str = Field(..., max_length=30)
    description: Optional[str] = None


class PermissionCreate(PermissionBase):
    pass


class PermissionUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=100)
    code: Optional[str] = Field(None, max_length=50)
    resource: Optional[str] = Field(None, max_length=50)
    action: Optional[str] = Field(None, max_length=30)
    description: Optional[str] = None


class PermissionResponse(PermissionBase):
    model_config = ConfigDict(from_attributes=True)
    
    id: UUID
    created_at: datetime


class UserRoleBase(BaseModel):
    user_id: UUID
    role_id: UUID


class UserRoleCreate(UserRoleBase):
    assigned_by: Optional[UUID] = None


class UserRoleResponse(UserRoleBase):
    model_config = ConfigDict(from_attributes=True)
    
    assigned_by: Optional[UUID] = None
    assigned_at: datetime
