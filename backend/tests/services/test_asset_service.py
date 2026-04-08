import pytest
from uuid import uuid4
from decimal import Decimal

from app.models.asset import Asset
from app.models.category import Category
from app.models.location import Location


@pytest.mark.asyncio
class TestAssetService:
    async def test_create_asset(self, db_session, test_category, test_user):
        asset = Asset(
            id=uuid4(),
            asset_code="SVC001",
            name="Service Test Asset",
            description="Asset created by service",
            status="active",
            category_id=test_category.id,
            purchase_price=Decimal("15000.00"),
            current_value=Decimal("15000.00"),
            created_by=test_user.id,
        )
        db_session.add(asset)
        await db_session.commit()
        await db_session.refresh(asset)

        assert asset.id is not None
        assert asset.asset_code == "SVC001"
        assert asset.name == "Service Test Asset"
        assert asset.purchase_price == Decimal("15000.00")

    async def test_asset_depreciation_calculation(
        self, db_session, test_category, test_user
    ):
        asset = Asset(
            id=uuid4(),
            asset_code="DEP001",
            name="Depreciating Asset",
            category_id=test_category.id,
            purchase_price=Decimal("10000.00"),
            current_value=Decimal("10000.00"),
            useful_life_years=5,
            depreciation_method="straight_line",
            created_by=test_user.id,
        )
        db_session.add(asset)
        await db_session.commit()

        assert asset.useful_life_years == 5
        assert asset.depreciation_method == "straight_line"

    async def test_asset_assignment(
        self, db_session, test_category, test_user, test_location
    ):
        asset = Asset(
            id=uuid4(),
            asset_code="ASN001",
            name="Assignable Asset",
            category_id=test_category.id,
            location_id=test_location.id,
            assigned_to=test_user.id,
            created_by=test_user.id,
        )
        db_session.add(asset)
        await db_session.commit()
        await db_session.refresh(asset)

        assert asset.assigned_to == test_user.id

    async def test_asset_status_transitions(
        self, db_session, test_category, test_user
    ):
        asset = Asset(
            id=uuid4(),
            asset_code="TRN001",
            name="Transition Asset",
            category_id=test_category.id,
            status="active",
            created_by=test_user.id,
        )
        db_session.add(asset)
        await db_session.commit()
        await db_session.refresh(asset)

        assert asset.status == "active"

        asset.status = "maintenance"
        await db_session.commit()
        await db_session.refresh(asset)

        assert asset.status == "maintenance"

        asset.status = "disposed"
        await db_session.commit()
        await db_session.refresh(asset)

        assert asset.status == "disposed"
