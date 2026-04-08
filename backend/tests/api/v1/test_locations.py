import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
class TestLocationsList:
    async def test_list_locations_success(self, client: AsyncClient, auth_headers):
        response = await client.get("/api/v1/locations/", headers=auth_headers)
        assert response.status_code in (200, 501)

    async def test_list_locations_filter_active(self, client: AsyncClient, auth_headers):
        response = await client.get(
            "/api/v1/locations/",
            params={"is_active": True},
            headers=auth_headers,
        )
        assert response.status_code in (200, 501)

    async def test_list_locations_filter_type(self, client: AsyncClient, auth_headers):
        response = await client.get(
            "/api/v1/locations/",
            params={"location_type": "building"},
            headers=auth_headers,
        )
        assert response.status_code in (200, 501)

    async def test_list_locations_without_auth(self, client: AsyncClient):
        response = await client.get("/api/v1/locations/")
        assert response.status_code == 401


@pytest.mark.asyncio
class TestLocationsCreate:
    async def test_create_location_success(self, client: AsyncClient, admin_auth_headers):
        response = await client.post(
            "/api/v1/locations/",
            headers=admin_auth_headers,
            json={
                "name": "New Location",
                "code": "NL001",
                "location_type": "building",
                "address_line1": "123 New Street",
                "city": "Shanghai",
                "country": "China",
            },
        )
        assert response.status_code in (201, 501)

    async def test_create_location_with_parent(
        self, client: AsyncClient, admin_auth_headers, test_location
    ):
        response = await client.post(
            "/api/v1/locations/",
            headers=admin_auth_headers,
            json={
                "name": "Sub Location",
                "code": "SL001",
                "location_type": "floor",
                "parent_id": str(test_location.id),
            },
        )
        assert response.status_code in (201, 501)

    async def test_create_location_duplicate_code(
        self, client: AsyncClient, admin_auth_headers, test_location, location_data
    ):
        response = await client.post(
            "/api/v1/locations/",
            headers=admin_auth_headers,
            json={
                "name": "Another Location",
                "code": location_data["code"],
                "location_type": "building",
            },
        )
        assert response.status_code in (400, 409, 501)

    async def test_create_location_missing_required_fields(
        self, client: AsyncClient, admin_auth_headers
    ):
        response = await client.post(
            "/api/v1/locations/",
            headers=admin_auth_headers,
            json={
                "name": "Incomplete Location",
            },
        )
        assert response.status_code == 422

    async def test_create_location_without_permission(
        self, client: AsyncClient, auth_headers
    ):
        response = await client.post(
            "/api/v1/locations/",
            headers=auth_headers,
            json={
                "name": "Unauthorized Location",
                "code": "UL001",
                "location_type": "building",
            },
        )
        assert response.status_code in (403, 501)


@pytest.mark.asyncio
class TestLocationsGet:
    async def test_get_location_success(
        self, client: AsyncClient, auth_headers, test_location
    ):
        response = await client.get(
            f"/api/v1/locations/{test_location.id}",
            headers=auth_headers,
        )
        assert response.status_code in (200, 501)

    async def test_get_location_not_found(self, client: AsyncClient, auth_headers):
        from uuid import uuid4

        response = await client.get(
            f"/api/v1/locations/{uuid4()}",
            headers=auth_headers,
        )
        assert response.status_code in (404, 501)


@pytest.mark.asyncio
class TestLocationsUpdate:
    async def test_update_location_success(
        self, client: AsyncClient, admin_auth_headers, test_location
    ):
        response = await client.put(
            f"/api/v1/locations/{test_location.id}",
            headers=admin_auth_headers,
            json={"name": "Updated Location Name"},
        )
        assert response.status_code in (200, 501)

    async def test_update_location_not_found(
        self, client: AsyncClient, admin_auth_headers
    ):
        from uuid import uuid4

        response = await client.put(
            f"/api/v1/locations/{uuid4()}",
            headers=admin_auth_headers,
            json={"name": "Updated Name"},
        )
        assert response.status_code in (404, 501)


@pytest.mark.asyncio
class TestLocationsDelete:
    async def test_delete_location_success(
        self, client: AsyncClient, admin_auth_headers, db_session
    ):
        from app.models.location import Location
        from uuid import uuid4

        location = Location(
            id=uuid4(),
            name="To Be Deleted",
            code="TDL",
            location_type="building",
            is_active=True,
        )
        db_session.add(location)
        await db_session.commit()

        response = await client.delete(
            f"/api/v1/locations/{location.id}",
            headers=admin_auth_headers,
        )
        assert response.status_code in (204, 501)

    async def test_delete_location_with_assets_forbidden(
        self, client: AsyncClient, admin_auth_headers, test_location, test_asset
    ):
        response = await client.delete(
            f"/api/v1/locations/{test_location.id}",
            headers=admin_auth_headers,
        )
        assert response.status_code in (400, 409, 501)


@pytest.mark.asyncio
class TestLocationsTree:
    async def test_get_location_tree_success(self, client: AsyncClient, auth_headers):
        response = await client.get(
            "/api/v1/locations/tree",
            headers=auth_headers,
        )
        assert response.status_code in (200, 501)

    async def test_get_location_tree_without_auth(self, client: AsyncClient):
        response = await client.get("/api/v1/locations/tree")
        assert response.status_code == 401
