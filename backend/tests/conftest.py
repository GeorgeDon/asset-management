import asyncio
from collections.abc import AsyncGenerator, Generator
from typing import Any
from uuid import uuid4

import pytest
import pytest_asyncio
from fastapi import FastAPI
from httpx import ASGITransport, AsyncClient
from sqlalchemy import create_engine
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.config import settings
from app.core.database import Base, get_db
from app.core.security import create_access_token, get_password_hash, verify_password


TEST_DATABASE_URL = "sqlite+aiosqlite:///:memory:"

test_engine = create_async_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
test_async_session_maker = async_sessionmaker(
    test_engine, class_=AsyncSession, expire_on_commit=False
)

test_sync_engine = create_engine(
    "sqlite:///:memory:",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
test_sync_session_maker = sessionmaker(
    autocommit=False, autoflush=False, bind=test_sync_engine
)


@pytest.fixture(scope="session")
def event_loop() -> Generator[asyncio.AbstractEventLoop, None, None]:
    loop = asyncio.get_event_loop_policy().new_event_loop()
    yield loop
    loop.close()


@pytest_asyncio.fixture(scope="function")
async def db_session() -> AsyncGenerator[AsyncSession, None]:
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with test_async_session_maker() as session:
        yield session

    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)


@pytest.fixture(scope="function")
def sync_db_session() -> Generator[Session, None, None]:
    with test_sync_engine.begin() as conn:
        Base.metadata.create_all(bind=conn)
    with test_sync_session_maker() as session:
        yield session
    with test_sync_engine.begin() as conn:
        Base.metadata.drop_all(bind=conn)


@pytest.fixture(scope="function")
async def app(db_session: AsyncSession) -> FastAPI:
    from app.main import app as main_app

    async def override_get_db() -> AsyncGenerator[AsyncSession, None]:
        yield db_session

    main_app.dependency_overrides[get_db] = override_get_db
    yield main_app
    main_app.dependency_overrides.clear()


@pytest_asyncio.fixture(scope="function")
async def client(app: FastAPI) -> AsyncGenerator[AsyncClient, None]:
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac


@pytest.fixture
def test_user_data() -> dict[str, Any]:
    return {
        "employee_id": "EMP001",
        "username": "testuser",
        "email": "test@example.com",
        "password": "TestPassword123!",
        "full_name": "Test User",
        "phone": "1234567890",
        "department": "IT",
        "job_title": "Engineer",
        "is_active": True,
        "is_system_admin": False,
    }


@pytest.fixture
def admin_user_data() -> dict[str, Any]:
    return {
        "employee_id": "ADMIN001",
        "username": "adminuser",
        "email": "admin@example.com",
        "password": "AdminPassword123!",
        "full_name": "Admin User",
        "department": "Admin",
        "is_active": True,
        "is_system_admin": True,
    }


@pytest.fixture
def test_user(db_session: AsyncSession, test_user_data: dict[str, Any]) -> Any:
    from app.models.user import User

    hashed_password = get_password_hash(test_user_data["password"])
    user = User(
        id=uuid4(),
        employee_id=test_user_data["employee_id"],
        username=test_user_data["username"],
        email=test_user_data["email"],
        password_hash=hashed_password,
        full_name=test_user_data["full_name"],
        phone=test_user_data.get("phone"),
        department=test_user_data.get("department"),
        job_title=test_user_data.get("job_title"),
        is_active=test_user_data["is_active"],
        is_system_admin=test_user_data["is_system_admin"],
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


@pytest.fixture
def admin_user(db_session: AsyncSession, admin_user_data: dict[str, Any]) -> Any:
    from app.models.user import User

    hashed_password = get_password_hash(admin_user_data["password"])
    user = User(
        id=uuid4(),
        employee_id=admin_user_data["employee_id"],
        username=admin_user_data["username"],
        email=admin_user_data["email"],
        password_hash=hashed_password,
        full_name=admin_user_data["full_name"],
        department=admin_user_data.get("department"),
        is_active=admin_user_data["is_active"],
        is_system_admin=admin_user_data["is_system_admin"],
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


@pytest.fixture
def user_token(test_user: Any) -> str:
    return create_access_token(data={"sub": str(test_user.id), "username": test_user.username})


@pytest.fixture
def admin_token(admin_user: Any) -> str:
    return create_access_token(data={"sub": str(admin_user.id), "username": admin_user.username})


@pytest.fixture
def auth_headers(user_token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {user_token}"}


@pytest.fixture
def admin_auth_headers(admin_token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {admin_token}"}


@pytest.fixture
def category_data() -> dict[str, Any]:
    return {
        "name": "Electronics",
        "code": "ELEC",
        "description": "Electronic devices and equipment",
        "depreciation_method": "straight_line",
        "default_useful_life": 5,
        "icon": "device",
        "color": "#3498db",
        "is_active": True,
    }


@pytest.fixture
def location_data() -> dict[str, Any]:
    return {
        "name": "Headquarters",
        "code": "HQ",
        "location_type": "building",
        "address_line1": "123 Main Street",
        "city": "Beijing",
        "state": "Beijing",
        "postal_code": "100000",
        "country": "China",
        "is_active": True,
    }


@pytest.fixture
def asset_data(category_data: dict[str, Any]) -> dict[str, Any]:
    return {
        "asset_code": "AST001",
        "name": "MacBook Pro",
        "description": "Apple MacBook Pro 16 inch",
        "status": "active",
        "purchase_price": 20000.00,
        "current_value": 18000.00,
        "currency": "CNY",
        "depreciation_method": "straight_line",
        "useful_life_years": 5,
        "serial_number": "SN123456789",
        "notes": "Test asset",
    }


@pytest.fixture
def test_category(db_session: AsyncSession, category_data: dict[str, Any]) -> Any:
    from app.models.category import Category

    category = Category(
        id=uuid4(),
        name=category_data["name"],
        code=category_data["code"],
        description=category_data.get("description"),
        depreciation_method=category_data.get("depreciation_method", "straight_line"),
        default_useful_life=category_data.get("default_useful_life"),
        icon=category_data.get("icon"),
        color=category_data.get("color"),
        is_active=category_data.get("is_active", True),
    )
    db_session.add(category)
    db_session.commit()
    db_session.refresh(category)
    return category


@pytest.fixture
def test_location(db_session: AsyncSession, location_data: dict[str, Any]) -> Any:
    from app.models.location import Location

    location = Location(
        id=uuid4(),
        name=location_data["name"],
        code=location_data["code"],
        location_type=location_data["location_type"],
        address_line1=location_data.get("address_line1"),
        city=location_data.get("city"),
        state=location_data.get("state"),
        postal_code=location_data.get("postal_code"),
        country=location_data.get("country", "China"),
        is_active=location_data.get("is_active", True),
    )
    db_session.add(location)
    db_session.commit()
    db_session.refresh(location)
    return location


@pytest.fixture
def test_asset(
    db_session: AsyncSession,
    test_category: Any,
    test_location: Any,
    test_user: Any,
    asset_data: dict[str, Any],
) -> Any:
    from app.models.asset import Asset

    asset = Asset(
        id=uuid4(),
        asset_code=asset_data["asset_code"],
        name=asset_data["name"],
        description=asset_data.get("description"),
        status=asset_data.get("status", "active"),
        category_id=test_category.id,
        location_id=test_location.id,
        purchase_price=asset_data.get("purchase_price"),
        current_value=asset_data.get("current_value"),
        currency=asset_data.get("currency", "CNY"),
        depreciation_method=asset_data.get("depreciation_method", "straight_line"),
        useful_life_years=asset_data.get("useful_life_years"),
        serial_number=asset_data.get("serial_number"),
        notes=asset_data.get("notes"),
        created_by=test_user.id,
    )
    db_session.add(asset)
    db_session.commit()
    db_session.refresh(asset)
    return asset
