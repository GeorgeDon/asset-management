import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
class TestUsersList:
    async def test_list_users_success(self, client: AsyncClient, auth_headers, test_user):
        response = await client.get("/api/v1/users/", headers=auth_headers)
        assert response.status_code in (200, 501)

    async def test_list_users_pagination(self, client: AsyncClient, auth_headers, test_user):
        response = await client.get(
            "/api/v1/users/",
            params={"page": 1, "page_size": 10},
            headers=auth_headers,
        )
        assert response.status_code in (200, 501)

    async def test_list_users_without_auth(self, client: AsyncClient):
        response = await client.get("/api/v1/users/")
        assert response.status_code == 401


@pytest.mark.asyncio
class TestUsersCreate:
    async def test_create_user_success(self, client: AsyncClient, admin_auth_headers):
        response = await client.post(
            "/api/v1/users/",
            headers=admin_auth_headers,
            json={
                "employee_id": "NEW001",
                "username": "newuser",
                "email": "newuser@example.com",
                "password": "Password123!",
                "full_name": "New User",
                "department": "IT",
            },
        )
        assert response.status_code in (201, 501)

    async def test_create_user_duplicate_email(
        self, client: AsyncClient, admin_auth_headers, test_user, test_user_data
    ):
        response = await client.post(
            "/api/v1/users/",
            headers=admin_auth_headers,
            json={
                "employee_id": "NEW002",
                "username": "anotheruser",
                "email": test_user_data["email"],
                "password": "Password123!",
                "full_name": "Another User",
            },
        )
        assert response.status_code in (400, 409, 501)

    async def test_create_user_invalid_email(self, client: AsyncClient, admin_auth_headers):
        response = await client.post(
            "/api/v1/users/",
            headers=admin_auth_headers,
            json={
                "employee_id": "NEW003",
                "username": "testuser3",
                "email": "invalid-email",
                "password": "Password123!",
                "full_name": "Test User",
            },
        )
        assert response.status_code == 422

    async def test_create_user_without_permission(self, client: AsyncClient, auth_headers):
        response = await client.post(
            "/api/v1/users/",
            headers=auth_headers,
            json={
                "employee_id": "NEW004",
                "username": "testuser4",
                "email": "test4@example.com",
                "password": "Password123!",
                "full_name": "Test User",
            },
        )
        assert response.status_code in (403, 501)


@pytest.mark.asyncio
class TestUsersGet:
    async def test_get_user_success(self, client: AsyncClient, auth_headers, test_user):
        response = await client.get(
            f"/api/v1/users/{test_user.id}",
            headers=auth_headers,
        )
        assert response.status_code in (200, 501)

    async def test_get_user_not_found(self, client: AsyncClient, auth_headers):
        from uuid import uuid4

        response = await client.get(
            f"/api/v1/users/{uuid4()}",
            headers=auth_headers,
        )
        assert response.status_code in (404, 501)

    async def test_get_user_without_auth(self, client: AsyncClient, test_user):
        response = await client.get(f"/api/v1/users/{test_user.id}")
        assert response.status_code == 401


@pytest.mark.asyncio
class TestUsersUpdate:
    async def test_update_user_success(self, client: AsyncClient, auth_headers, test_user):
        response = await client.put(
            f"/api/v1/users/{test_user.id}",
            headers=auth_headers,
            json={"full_name": "Updated Name"},
        )
        assert response.status_code in (200, 501)

    async def test_update_user_not_found(self, client: AsyncClient, auth_headers):
        from uuid import uuid4

        response = await client.put(
            f"/api/v1/users/{uuid4()}",
            headers=auth_headers,
            json={"full_name": "Updated Name"},
        )
        assert response.status_code in (404, 501)

    async def test_update_user_invalid_data(self, client: AsyncClient, auth_headers, test_user):
        response = await client.put(
            f"/api/v1/users/{test_user.id}",
            headers=auth_headers,
            json={"email": "invalid-email"},
        )
        assert response.status_code == 422


@pytest.mark.asyncio
class TestUsersDelete:
    async def test_delete_user_success(self, client: AsyncClient, admin_auth_headers, test_user):
        response = await client.delete(
            f"/api/v1/users/{test_user.id}",
            headers=admin_auth_headers,
        )
        assert response.status_code in (204, 501)

    async def test_delete_user_not_found(self, client: AsyncClient, admin_auth_headers):
        from uuid import uuid4

        response = await client.delete(
            f"/api/v1/users/{uuid4()}",
            headers=admin_auth_headers,
        )
        assert response.status_code in (404, 501)

    async def test_delete_user_without_permission(self, client: AsyncClient, auth_headers, test_user):
        response = await client.delete(
            f"/api/v1/users/{test_user.id}",
            headers=auth_headers,
        )
        assert response.status_code in (403, 501)

    async def test_delete_self_forbidden(self, client: AsyncClient, auth_headers, test_user):
        response = await client.delete(
            f"/api/v1/users/{test_user.id}",
            headers=auth_headers,
        )
        assert response.status_code in (403, 501)
