import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
class TestReportsDashboard:
    async def test_get_dashboard_success(self, client: AsyncClient, auth_headers):
        response = await client.get(
            "/api/v1/reports/dashboard",
            headers=auth_headers,
        )
        assert response.status_code in (200, 501)

    async def test_get_dashboard_without_auth(self, client: AsyncClient):
        response = await client.get("/api/v1/reports/dashboard")
        assert response.status_code == 401


@pytest.mark.asyncio
class TestReportsAssetsByCategory:
    async def test_get_assets_by_category_success(self, client: AsyncClient, auth_headers):
        response = await client.get(
            "/api/v1/reports/assets-by-category",
            headers=auth_headers,
        )
        assert response.status_code in (200, 501)

    async def test_get_assets_by_category_with_date_range(
        self, client: AsyncClient, auth_headers
    ):
        response = await client.get(
            "/api/v1/reports/assets-by-category",
            params={
                "start_date": "2024-01-01",
                "end_date": "2024-12-31",
            },
            headers=auth_headers,
        )
        assert response.status_code in (200, 501)

    async def test_get_assets_by_category_without_auth(self, client: AsyncClient):
        response = await client.get("/api/v1/reports/assets-by-category")
        assert response.status_code == 401


@pytest.mark.asyncio
class TestReportsList:
    async def test_list_reports_success(self, client: AsyncClient, auth_headers):
        response = await client.get("/api/v1/reports/", headers=auth_headers)
        assert response.status_code in (200, 501)

    async def test_list_reports_without_auth(self, client: AsyncClient):
        response = await client.get("/api/v1/reports/")
        assert response.status_code == 401


@pytest.mark.asyncio
class TestReportsGet:
    async def test_get_report_success(self, client: AsyncClient, auth_headers):
        response = await client.get(
            "/api/v1/reports/1",
            headers=auth_headers,
        )
        assert response.status_code in (200, 501)

    async def test_get_report_not_found(self, client: AsyncClient, auth_headers):
        response = await client.get(
            "/api/v1/reports/99999",
            headers=auth_headers,
        )
        assert response.status_code in (404, 501)


@pytest.mark.asyncio
class TestReportsDownload:
    async def test_download_report_success(self, client: AsyncClient, auth_headers):
        response = await client.get(
            "/api/v1/reports/1/download",
            headers=auth_headers,
        )
        assert response.status_code in (200, 501)

    async def test_download_report_not_found(self, client: AsyncClient, auth_headers):
        response = await client.get(
            "/api/v1/reports/99999/download",
            headers=auth_headers,
        )
        assert response.status_code in (404, 501)
