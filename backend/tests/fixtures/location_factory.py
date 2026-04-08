import uuid
from decimal import Decimal
from factory import Faker, LazyAttribute, Sequence
from factory.bases import Factory
from factory.faker import Faker as FactoryFaker

from app.models.location import Location


FactoryFaker.seed(12345)


class LocationFactory(Factory):
    class Meta:
        model = Location

    id = LazyAttribute(lambda x: uuid.uuid4())
    name = Sequence(lambda n: f"Location {n}")
    code = Sequence(lambda n: f"LOC{n:03d}")
    parent_id = None
    location_type = "building"
    address_line1 = FactoryFaker("street_address")
    address_line2 = None
    city = FactoryFaker("city")
    state = FactoryFaker("state")
    postal_code = FactoryFaker("zipcode")
    country = "China"
    latitude = None
    longitude = None
    capacity = None
    is_active = True
    created_at = FactoryFaker("date_time")
    updated_at = FactoryFaker("date_time")


class WarehouseLocationFactory(LocationFactory):
    location_type = "warehouse"
    name = Sequence(lambda n: f"Warehouse {n}")
    code = Sequence(lambda n: f"WH{n:03d}")


class OfficeLocationFactory(LocationFactory):
    location_type = "office"
    name = Sequence(lambda n: f"Office {n}")
    code = Sequence(lambda n: f"OFF{n:03d}")
