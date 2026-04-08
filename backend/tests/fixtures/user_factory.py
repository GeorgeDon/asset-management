import uuid
from factory import Faker, LazyAttribute, Sequence, SubFactory
from factory.bases import Factory
from factory.faker import Faker as FactoryFaker

from app.core.security import get_password_hash
from app.models.user import User


FactoryFaker.seed(12345)


class UserFactory(Factory):
    class Meta:
        model = User

    id = LazyAttribute(lambda x: uuid.uuid4())
    employee_id = Sequence(lambda n: f"EMP{n:05d}")
    username = Sequence(lambda n: f"user{n}")
    email = Sequence(lambda n: f"user{n}@example.com")
    password_hash = LazyAttribute(lambda x: get_password_hash("TestPassword123!"))
    full_name = FactoryFaker("name")
    phone = FactoryFaker("phone_number")
    mobile = FactoryFaker("phone_number")
    avatar_url = None
    department = FactoryFaker("word")
    job_title = FactoryFaker("job")
    manager_id = None
    location_id = None
    is_active = True
    is_system_admin = False
    last_login_at = None
    created_by = None
    created_at = FactoryFaker("date_time")
    updated_by = None
    updated_at = FactoryFaker("date_time")


class AdminUserFactory(UserFactory):
    is_system_admin = True
    username = Sequence(lambda n: f"admin{n}")
    email = Sequence(lambda n: f"admin{n}@example.com")
    employee_id = Sequence(lambda n: f"ADM{n:05d}")


class SystemAdminFactory(UserFactory):
    is_system_admin = True
    is_system_admin = True
    username = Sequence(lambda n: f"sysadmin{n}")
    email = Sequence(lambda n: f"sysadmin{n}@example.com")
    employee_id = Sequence(lambda n: f"SYS{n:05d}")
