import uuid
from decimal import Decimal
from factory import Faker, LazyAttribute, Sequence, SubFactory
from factory.bases import Factory
from factory.faker import Faker as FactoryFaker

from app.models.asset import Asset


FactoryFaker.seed(12345)


class AssetFactory(Factory):
    class Meta:
        model = Asset

    id = LazyAttribute(lambda x: uuid.uuid4())
    asset_code = Sequence(lambda n: f"AST{n:06d}")
    name = Sequence(lambda n: f"Asset {n}")
    description = FactoryFaker("sentence")
    status = "active"
    category_id = LazyAttribute(lambda x: uuid.uuid4())
    model_id = None
    location_id = None
    custom_location = None
    purchase_price = FactoryFaker("pydecimal", left_digits=6, right_digits=2, positive=True)
    current_value = FactoryFaker("pydecimal", left_digits=6, right_digits=2, positive=True)
    currency = "CNY"
    depreciation_method = "straight_line"
    useful_life_years = 5
    salvage_value = Decimal("0")
    purchase_date = None
    warranty_start = None
    warranty_end = None
    depreciation_start_date = None
    disposal_date = None
    disposal_method = None
    disposal_value = None
    supplier_id = None
    manufacturer_id = None
    serial_number = Sequence(lambda n: f"SN{n:010d}")
    batch_number = None
    assigned_to = None
    created_by = None
    created_at = FactoryFaker("date_time")
    updated_by = None
    updated_at = FactoryFaker("date_time")
    notes = None
    metadata = None


class ActiveAssetFactory(AssetFactory):
    status = "active"


class InactiveAssetFactory(AssetFactory):
    status = "inactive"


class DisposedAssetFactory(AssetFactory):
    status = "disposed"
    disposal_date = FactoryFaker("date_object")
    disposal_method = "sold"
    disposal_value = FactoryFaker("pydecimal", left_digits=5, right_digits=2, positive=True)
