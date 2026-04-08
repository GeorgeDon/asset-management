import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
class TestRoot:
    async def test_root_endpoint(self, client: AsyncClient):
        response = await client.get("/")
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        assert "version" in data

    async def test_health_check(self, client: AsyncClient):
        response = await client.get("/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"


@pytest.mark.asyncio
class TestAPIV1:
    async def test_api_v1_auth_endpoints_exist(self, client: AsyncClient):
        response = await client.post("/api/v1/auth/login", json={})
        assert response.status_code in (422, 501)

    async def test_api_v1_users_endpoints_exist(self, client: AsyncClient):
        response = await client.get("/api/v1/users/")
        assert response.status_code in (401, 501)

    async def test_api_v1_assets_endpoints_exist(self, client: AsyncClient):
        response = await client.get("/api/v1/assets/")
        assert response.status_code in (401, 501)

    async def test_api_v1_categories_endpoints_exist(self, client: AsyncClient):
        response = await client.get("/api/v1/categories/")
        assert response.status_code in (401, 501)

    async def test_api_v1_locations_endpoints_exist(self, client: AsyncClient):
        response = await client.get("/api/v1/locations/")
        assert response.status_code in (401, 501)

    async def test_api_v1_reports_endpoints_exist(self, client: AsyncClient):
        response = await client.get("/api/v1/reports/")
        assert response.status_code in (401, 501)
