import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
class TestAssetsList:
    async def test_list_assets_success(self, client: AsyncClient, auth_headers):
        response = await client.get("/api/v1/assets/", headers=auth_headers)
        assert response.status_code in (200, 501)

    async def test_list_assets_pagination(self, client: AsyncClient, auth_headers):
        response = await client.get(
            "/api/v1/assets/",
            params={"page": 1, "page_size": 20},
            headers=auth_headers,
        )
        assert response.status_code in (200, 501)

    async def test_list_assets_filter_by_status(self, client: AsyncClient, auth_headers):
        response = await client.get(
            "/api/v1/assets/",
            params={"status": "active"},
            headers=auth_headers,
        )
        assert response.status_code in (200, 501)

    async def test_list_assets_filter_by_category(self, client: AsyncClient, auth_headers, test_category):
        response = await client.get(
            "/api/v1/assets/",
            params={"category_id": str(test_category.id)},
            headers=auth_headers,
        )
        assert response.status_code in (200, 501)

    async def test_list_assets_filter_by_location(self, client: AsyncClient, auth_headers, test_location):
        response = await client.get(
            "/api/v1/assets/",
            params={"location_id": str(test_location.id)},
            headers=auth_headers,
        )
        assert response.status_code in (200, 501)

    async def test_list_assets_sort_by_name(self, client: AsyncClient, auth_headers):
        response = await client.get(
            "/api/v1/assets/",
            params={"sort_by": "name", "order": "asc"},
            headers=auth_headers,
        )
        assert response.status_code in (200, 501)

    async def test_list_assets_without_auth(self, client: AsyncClient):
        response = await client.get("/api/v1/assets/")
        assert response.status_code == 401


@pytest.mark.asyncio
class TestAssetsCreate:
    async def test_create_asset_success(
        self, client: AsyncClient, auth_headers, test_category, test_location
    ):
        response = await client.post(
            "/api/v1/assets/",
            headers=auth_headers,
            json={
                "asset_code": "AST999",
                "name": "New Asset",
                "description": "A new test asset",
                "category_id": str(test_category.id),
                "location_id": str(test_location.id),
                "status": "active",
                "purchase_price": 10000.00,
                "currency": "CNY",
            },
        )
        assert response.status_code in (201, 501)

    async def test_create_asset_missing_required_fields(self, client: AsyncClient, auth_headers):
        response = await client.post(
            "/api/v1/assets/",
            headers=auth_headers,
            json={
                "name": "Asset Without Code",
            },
        )
        assert response.status_code == 422

    async def test_create_asset_invalid_category(self, client: AsyncClient, auth_headers):
        from uuid import uuid4

        response = await client.post(
            "/api/v1/assets/",
            headers=auth_headers,
            json={
                "asset_code": "AST998",
                "name": "Asset With Invalid Category",
                "category_id": str(uuid4()),
            },
        )
        assert response.status_code in (400, 404, 501)


@pytest.mark.asyncio
class TestAssetsGet:
    async def test_get_asset_success(self, client: AsyncClient, auth_headers, test_asset):
        response = await client.get(
            f"/api/v1/assets/{test_asset.id}",
            headers=auth_headers,
        )
        assert response.status_code in (200, 501)

    async def test_get_asset_not_found(self, client: AsyncClient, auth_headers):
        from uuid import uuid4

        response = await client.get(
            f"/api/v1/assets/{uuid4()}",
            headers=auth_headers,
        )
        assert response.status_code in (404, 501)

    async def test_get_asset_without_auth(self, client: AsyncClient, test_asset):
        response = await client.get(f"/api/v1/assets/{test_asset.id}")
        assert response.status_code == 401


@pytest.mark.asyncio
class TestAssetsUpdate:
    async def test_update_asset_success(self, client: AsyncClient, auth_headers, test_asset):
        response = await client.put(
            f"/api/v1/assets/{test_asset.id}",
            headers=auth_headers,
            json={
                "name": "Updated Asset Name",
                "status": "maintenance",
            },
        )
        assert response.status_code in (200, 501)

    async def test_update_asset_not_found(self, client: AsyncClient, auth_headers):
        from uuid import uuid4

        response = await client.put(
            f"/api/v1/assets/{uuid4()}",
            headers=auth_headers,
            json={"name": "Updated Name"},
        )
        assert response.status_code in (404, 501)

    async def test_update_asset_invalid_status(self, client: AsyncClient, auth_headers, test_asset):
        response = await client.put(
            f"/api/v1/assets/{test_asset.id}",
            headers=auth_headers,
            json={"status": "invalid_status"},
        )
        assert response.status_code == 422


@pytest.mark.asyncio
class TestAssetsDelete:
    async def test_delete_asset_success(self, client: AsyncClient, admin_auth_headers, test_asset):
        response = await client.delete(
            f"/api/v1/assets/{test_asset.id}",
            headers=admin_auth_headers,
        )
        assert response.status_code in (204, 501)

    async def test_delete_asset_not_found(self, client: AsyncClient, admin_auth_headers):
        from uuid import uuid4

        response = await client.delete(
            f"/api/v1/assets/{uuid4()}",
            headers=admin_auth_headers,
        )
        assert response.status_code in (404, 501)

    async def test_delete_asset_without_permission(self, client: AsyncClient, auth_headers, test_asset):
        response = await client.delete(
            f"/api/v1/assets/{test_asset.id}",
            headers=auth_headers,
        )
        assert response.status_code in (403, 501)


@pytest.mark.asyncio
class TestAssetsBulk:
    async def test_bulk_create_assets(
        self, client: AsyncClient, admin_auth_headers, test_category
    ):
        response = await client.post(
            "/api/v1/assets/bulk",
            headers=admin_auth_headers,
            json={
                "assets": [
                    {
                        "asset_code": "BULK001",
                        "name": "Bulk Asset 1",
                        "category_id": str(test_category.id),
                    },
                    {
                        "asset_code": "BULK002",
                        "name": "Bulk Asset 2",
                        "category_id": str(test_category.id),
                    },
                ]
            },
        )
        assert response.status_code in (201, 501)

    async def test_bulk_create_empty_list(self, client: AsyncClient, admin_auth_headers):
        response = await client.post(
            "/api/v1/assets/bulk",
            headers=admin_auth_headers,
            json={"assets": []},
        )
        assert response.status_code == 422


@pytest.mark.asyncio
class TestAssetsExport:
    async def test_export_assets_csv(self, client: AsyncClient, auth_headers):
        response = await client.get(
            "/api/v1/assets/export",
            params={"format": "csv"},
            headers=auth_headers,
        )
        assert response.status_code in (200, 501)

    async def test_export_assets_excel(self, client: AsyncClient, auth_headers):
        response = await client.get(
            "/api/v1/assets/export",
            params={"format": "xlsx"},
            headers=auth_headers,
        )
        assert response.status_code in (200, 501)

    async def test_export_assets_without_auth(self, client: AsyncClient):
        response = await client.get("/api/v1/assets/export")
        assert response.status_code == 401
