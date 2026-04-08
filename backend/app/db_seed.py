from datetime import datetime
from uuid import UUID, uuid4
from typing import Dict
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.user import User, Role, UserRole
from app.core.security import get_password_hash


async def create_default_roles(db: AsyncSession) -> Dict[str, Role]:
    roles_data = [
        {"name": "Administrator", "code": "admin", "description": "System administrator with full access", "is_system_role": True},
        {"name": "Manager", "code": "manager", "description": "Manager with limited admin access", "is_system_role": True},
        {"name": "User", "code": "user", "description": "Regular user with basic access", "is_system_role": True},
    ]
    
    roles = {}
    for role_data in roles_data:
        result = await db.execute(select(Role).where(Role.code == role_data["code"]))
        existing_role = result.scalar_one_or_none()
        
        if existing_role:
            roles[role_data["code"]] = existing_role
        else:
            role = Role(id=uuid4(), **role_data)
            db.add(role)
            roles[role_data["code"]] = role
    
    await db.commit()
    return roles


async def create_default_admin(db: AsyncSession, admin_role: Role) -> User:
    result = await db.execute(select(User).where(User.username == "admin"))
    existing_admin = result.scalar_one_or_none()
    
    if existing_admin:
        return existing_admin
    
    admin = User(
        id=uuid4(),
        employee_id="EMP001",
        username="admin",
        email="admin@example.com",
        password_hash=get_password_hash("admin123"),
        full_name="System Administrator",
        is_active=True,
        is_system_admin=True,
    )
    db.add(admin)
    await db.flush()
    
    user_role = UserRole(
        user_id=admin.id,
        role_id=admin_role.id,
    )
    db.add(user_role)
    await db.commit()
    await db.refresh(admin)
    
    return admin


async def seed_database(db: AsyncSession) -> None:
    await create_default_roles(db)
    
    result = await db.execute(select(Role).where(Role.code == "admin"))
    admin_role = result.scalar_one()
    await create_default_admin(db, admin_role)
