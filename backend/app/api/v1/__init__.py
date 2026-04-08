from fastapi import APIRouter
from app.api.v1 import auth, users, assets, categories, locations, reports

api_router = APIRouter(prefix="/v1")

api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(assets.router)
api_router.include_router(categories.router)
api_router.include_router(locations.router)
api_router.include_router(reports.router)
