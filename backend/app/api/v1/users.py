from fastapi import APIRouter

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/")
async def list_users():
    return {"message": "list users endpoint"}


@router.get("/{user_id}")
async def get_user(user_id: int):
    return {"message": f"get user {user_id} endpoint"}


@router.post("/")
async def create_user():
    return {"message": "create user endpoint"}


@router.put("/{user_id}")
async def update_user(user_id: int):
    return {"message": f"update user {user_id} endpoint"}


@router.delete("/{user_id}")
async def delete_user(user_id: int):
    return {"message": f"delete user {user_id} endpoint"}
