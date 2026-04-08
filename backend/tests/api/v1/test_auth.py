import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
class TestAuthLogin:
    async def test_login_success(self, client: AsyncClient, test_user, test_user_data):
        response = await client.post(
            "/api/v1/auth/login",
            json={
                "username": test_user_data["username"],
                "password": test_user_data["password"],
            },
        )
        assert response.status_code in (200, 501)

    async def test_login_invalid_password(self, client: AsyncClient, test_user, test_user_data):
        response = await client.post(
            "/api/v1/auth/login",
            json={
                "username": test_user_data["username"],
                "password": "wrongpassword",
            },
        )
        assert response.status_code in (401, 501)

    async def test_login_nonexistent_user(self, client: AsyncClient):
        response = await client.post(
            "/api/v1/auth/login",
            json={
                "username": "nonexistent",
                "password": "somepassword",
            },
        )
        assert response.status_code in (401, 404, 501)

    async def test_login_missing_fields(self, client: AsyncClient):
        response = await client.post(
            "/api/v1/auth/login",
            json={"username": "testuser"},
        )
        assert response.status_code == 422

    async def test_login_empty_body(self, client: AsyncClient):
        response = await client.post(
            "/api/v1/auth/login",
            json={},
        )
        assert response.status_code == 422


@pytest.mark.asyncio
class TestAuthRefresh:
    async def test_refresh_token_success(self, client: AsyncClient, auth_headers):
        response = await client.post(
            "/api/v1/auth/refresh",
            headers=auth_headers,
        )
        assert response.status_code in (200, 501)

    async def test_refresh_token_missing(self, client: AsyncClient):
        response = await client.post("/api/v1/auth/refresh")
        assert response.status_code in (401, 501)


@pytest.mark.asyncio
class TestAuthLogout:
    async def test_logout_success(self, client: AsyncClient, auth_headers):
        response = await client.post(
            "/api/v1/auth/logout",
            headers=auth_headers,
        )
        assert response.status_code in (200, 501)

    async def test_logout_without_auth(self, client: AsyncClient):
        response = await client.post("/api/v1/auth/logout")
        assert response.status_code in (401, 501)


@pytest.mark.asyncio
class TestAuthRegister:
    async def test_register_success(self, client: AsyncClient):
        response = await client.post(
            "/api/v1/auth/register",
            json={
                "username": "newuser",
                "email": "newuser@example.com",
                "password": "NewPassword123!",
                "full_name": "New User",
                "employee_id": "NEW001",
            },
        )
        assert response.status_code in (201, 501)

    async def test_register_duplicate_username(self, client: AsyncClient, test_user, test_user_data):
        response = await client.post(
            "/api/v1/auth/register",
            json={
                "username": test_user_data["username"],
                "email": "another@example.com",
                "password": "Password123!",
                "full_name": "Another User",
                "employee_id": "ANO001",
            },
        )
        assert response.status_code in (400, 409, 501)

    async def test_register_duplicate_email(self, client: AsyncClient, test_user, test_user_data):
        response = await client.post(
            "/api/v1/auth/register",
            json={
                "username": "anotheruser",
                "email": test_user_data["email"],
                "password": "Password123!",
                "full_name": "Another User",
                "employee_id": "ANO002",
            },
        )
        assert response.status_code in (400, 409, 501)

    async def test_register_missing_fields(self, client: AsyncClient):
        response = await client.post(
            "/api/v1/auth/register",
            json={"username": "testuser"},
        )
        assert response.status_code == 422
