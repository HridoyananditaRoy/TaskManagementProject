from fastapi import APIRouter, Depends, HTTPException
from ..middleware.admin import admin_required
from ..db import users_db,tasks_db
from bson import ObjectId

router = APIRouter(
    prefix="/admin",
    tags=["Admin"]
)

# View users
@router.get("/view")
async def view_users(current_user = Depends(admin_required)):
    users = await users_db.find({"role":"user"}).to_list(None)

    # Convert ObjectId to Str
    for user in users:
        user["_id"] = str(user["_id"])

    return users


# approve users
@router.put("/approve/{user_id}")
async def view_users(user_id:str , current_user = Depends(admin_required)):
    result = await users_db.update_one(
         {"_id": ObjectId(user_id)},
        {"$set": {"isApproved": True}}
    )

    if result.modified_count == 0:
        raise HTTPException(
            status_code=404, detail="User not Found"
        )
    return {"message": "User approved successfully"}