import pytest
from uuid import uuid4

from app.models.user import User
from app.models.category import Category
from app.models.location import Location
from app.models.asset import Asset


@pytest.mark.asyncio
class TestUserModel:
    async def test_create_user(self, db_session):
        user = User(
            id=uuid4(),
            employee_id="EMP001",
            username="testuser",
            email="test@example.com",
            password_hash="hashed_password",
            full_name="Test User",
            is_active=True,
            is_system_admin=False,
        )
        db_session.add(user)
        await db_session.commit()
        await db_session.refresh(user)

        assert user.id is not None
        assert user.employee_id == "EMP001"
        assert user.username == "testuser"
        assert user.email == "test@example.com"
        assert user.is_active is True
        assert user.is_system_admin is False

    async def test_user_default_values(self, db_session):
        user = User(
            id=uuid4(),
            employee_id="EMP002",
            username="defaultuser",
            email="default@example.com",
            password_hash="hashed_password",
            full_name="Default User",
        )
        db_session.add(user)
        await db_session.commit()
        await db_session.refresh(user)

        assert user.is_active is True
        assert user.is_system_admin is False


@pytest.mark.asyncio
class TestCategoryModel:
    async def test_create_category(self, db_session):
        category = Category(
            id=uuid4(),
            name="Electronics",
            code="ELEC",
            description="Electronic devices",
            is_active=True,
        )
        db_session.add(category)
        await db_session.commit()
        await db_session.refresh(category)

        assert category.id is not None
        assert category.name == "Electronics"
        assert category.code == "ELEC"
        assert category.is_active is True

    async def test_category_with_parent(self, db_session):
        parent = Category(
            id=uuid4(),
            name="Parent Category",
            code="PARENT",
            is_active=True,
        )
        db_session.add(parent)
        await db_session.commit()
        await db_session.refresh(parent)

        child = Category(
            id=uuid4(),
            name="Child Category",
            code="CHILD",
            parent_id=parent.id,
            is_active=True,
        )
        db_session.add(child)
        await db_session.commit()
        await db_session.refresh(child)

        assert child.parent_id == parent.id


@pytest.mark.asyncio
class TestLocationModel:
    async def test_create_location(self, db_session):
        location = Location(
            id=uuid4(),
            name="Headquarters",
            code="HQ",
            location_type="building",
            address_line1="123 Main St",
            city="Beijing",
            country="China",
            is_active=True,
        )
        db_session.add(location)
        await db_session.commit()
        await db_session.refresh(location)

        assert location.id is not None
        assert location.name == "Headquarters"
        assert location.code == "HQ"
        assert location.location_type == "building"
        assert location.is_active is True

    async def test_location_default_country(self, db_session):
        location = Location(
            id=uuid4(),
            name="Office",
            code="OFF",
            location_type="office",
        )
        db_session.add(location)
        await db_session.commit()
        await db_session.refresh(location)

        assert location.country == "China"


@pytest.mark.asyncio
class TestAssetModel:
    async def test_create_asset(self, db_session, test_category):
        asset = Asset(
            id=uuid4(),
            asset_code="AST001",
            name="MacBook Pro",
            description="Apple laptop",
            status="active",
            category_id=test_category.id,
            purchase_price=20000.00,
            current_value=18000.00,
            currency="CNY",
        )
        db_session.add(asset)
        await db_session.commit()
        await db_session.refresh(asset)

        assert asset.id is not None
        assert asset.asset_code == "AST001"
        assert asset.name == "MacBook Pro"
        assert asset.status == "active"
        assert asset.category_id == test_category.id

    async def test_asset_default_status(self, db_session, test_category):
        asset = Asset(
            id=uuid4(),
            asset_code="AST002",
            name="iPhone",
            category_id=test_category.id,
        )
        db_session.add(asset)
        await db_session.commit()
        await db_session.refresh(asset)

        assert asset.status == "active"

    async def test_asset_with_location(
        self, db_session, test_category, test_location
    ):
        asset = Asset(
            id=uuid4(),
            asset_code="AST003",
            name="Desktop PC",
            category_id=test_category.id,
            location_id=test_location.id,
        )
        db_session.add(asset)
        await db_session.commit()
        await db_session.refresh(asset)

        assert asset.location_id == test_location.id
