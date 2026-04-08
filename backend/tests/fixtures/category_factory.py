import uuid
from decimal import Decimal
from factory import Faker, LazyAttribute, Sequence
from factory.bases import Factory
from factory.faker import Faker as FactoryFaker

from app.models.category import Category


FactoryFaker.seed(12345)


class CategoryFactory(Factory):
    class Meta:
        model = Category

    id = LazyAttribute(lambda x: uuid.uuid4())
    name = Sequence(lambda n: f"Category {n}")
    code = Sequence(lambda n: f"CAT{n:03d}")
    parent_id = None
    description = FactoryFaker("sentence")
    depreciation_method = "straight_line"
    default_useful_life = 5
    icon = "folder"
    color = "#3498db"
    is_active = True
    created_at = FactoryFaker("date_time")
    updated_at = FactoryFaker("date_time")


class SubCategoryFactory(CategoryFactory):
    name = Sequence(lambda n: f"SubCategory {n}")
    code = Sequence(lambda n: f"SUB{n:03d}")
