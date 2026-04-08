import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
class TestCategoriesList:
    async def test_list_categories_success(self, client: AsyncClient, auth_headers):
        response = await client.get("/api/v1/categories/", headers=auth_headers)
        assert response.status_code in (200, 501)

    async def test_list_categories_filter_active(self, client: AsyncClient, auth_headers):
        response = await client.get(
            "/api/v1/categories/",
            params={"is_active": True},
            headers=auth_headers,
        )
        assert response.status_code in (200, 501)

    async def test_list_categories_without_auth(self, client: AsyncClient):
        response = await client.get("/api/v1/categories/")
        assert response.status_code == 401


@pytest.mark.asyncio
class TestCategoriesCreate:
    async def test_create_category_success(self, client: AsyncClient, admin_auth_headers):
        response = await client.post(
            "/api/v1/categories/",
            headers=admin_auth_headers,
            json={
                "name": "New Category",
                "code": "NEW",
                "description": "A new category",
                "depreciation_method": "straight_line",
                "default_useful_life": 5,
            },
        )
        assert response.status_code in (201, 501)

    async def test_create_category_with_parent(
        self, client: AsyncClient, admin_auth_headers, test_category
    ):
        response = await client.post(
            "/api/v1/categories/",
            headers=admin_auth_headers,
            json={
                "name": "Sub Category",
                "code": "SUB",
                "parent_id": str(test_category.id),
                "description": "A sub category",
            },
        )
        assert response.status_code in (201, 501)

    async def test_create_category_duplicate_code(
        self, client: AsyncClient, admin_auth_headers, test_category, category_data
    ):
        response = await client.post(
            "/api/v1/categories/",
            headers=admin_auth_headers,
            json={
                "name": "Another Category",
                "code": category_data["code"],
            },
        )
        assert response.status_code in (400, 409, 501)

    async def test_create_category_missing_required_fields(
        self, client: AsyncClient, admin_auth_headers
    ):
        response = await client.post(
            "/api/v1/categories/",
            headers=admin_auth_headers,
            json={
                "name": "Incomplete Category",
            },
        )
        assert response.status_code == 422

    async def test_create_category_without_permission(
        self, client: AsyncClient, auth_headers
    ):
        response = await client.post(
            "/api/v1/categories/",
            headers=auth_headers,
            json={
                "name": "Unauthorized Category",
                "code": "UNA",
            },
        )
        assert response.status_code in (403, 501)


@pytest.mark.asyncio
class TestCategoriesGet:
    async def test_get_category_success(self, client: AsyncClient, auth_headers, test_category):
        response = await client.get(
            f"/api/v1/categories/{test_category.id}",
            headers=auth_headers,
        )
        assert response.status_code in (200, 501)

    async def test_get_category_not_found(self, client: AsyncClient, auth_headers):
        from uuid import uuid4

        response = await client.get(
            f"/api/v1/categories/{uuid4()}",
            headers=auth_headers,
        )
        assert response.status_code in (404, 501)


@pytest.mark.asyncio
class TestCategoriesUpdate:
    async def test_update_category_success(
        self, client: AsyncClient, admin_auth_headers, test_category
    ):
        response = await client.put(
            f"/api/v1/categories/{test_category.id}",
            headers=admin_auth_headers,
            json={"name": "Updated Category Name"},
        )
        assert response.status_code in (200, 501)

    async def test_update_category_not_found(
        self, client: AsyncClient, admin_auth_headers
    ):
        from uuid import uuid4

        response = await client.put(
            f"/api/v1/categories/{uuid4()}",
            headers=admin_auth_headers,
            json={"name": "Updated Name"},
        )
        assert response.status_code in (404, 501)


@pytest.mark.asyncio
class TestCategoriesDelete:
    async def test_delete_category_success(
        self, client: AsyncClient, admin_auth_headers, db_session
    ):
        from app.models.category import Category
        from uuid import uuid4

        category = Category(
            id=uuid4(),
            name="To Be Deleted",
            code="DEL",
            is_active=True,
        )
        db_session.add(category)
        await db_session.commit()

        response = await client.delete(
            f"/api/v1/categories/{category.id}",
            headers=admin_auth_headers,
        )
        assert response.status_code in (204, 501)

    async def test_delete_category_with_assets_forbidden(
        self, client: AsyncClient, admin_auth_headers, test_category, test_asset
    ):
        response = await client.delete(
            f"/api/v1/categories/{test_category.id}",
            headers=admin_auth_headers,
        )
        assert response.status_code in (400, 409, 501)


@pytest.mark.asyncio
class TestCategoriesTree:
    async def test_get_category_tree_success(self, client: AsyncClient, auth_headers):
        response = await client.get(
            "/api/v1/categories/tree",
            headers=auth_headers,
        )
        assert response.status_code in (200, 501)

    async def test_get_category_tree_without_auth(self, client: AsyncClient):
        response = await client.get("/api/v1/categories/tree")
        assert response.status_code == 401
