# If you are building an application or a web API, it's rarely the case that you can put everything in a single file.
# FastAPI provides a convenience tool to structure your application while keeping all the flexibility.
# There are several __init__.py files: one in each directory or subdirectory.
# This is what allows importing code from one file into another.
# __init__ => a collection of "Python modules"

from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from ..schemas import UserCreate, ShowTask, ShowUser, UserUpdate
from ..db import users_db, tasks_db
from bson import ObjectId
from passlib.context import CryptContext
from ..tokenjwt import create_access_token
from typing import List
from datetime import datetime
from ..oauth import get_current_user



router = APIRouter(
    prefix="/user",
    tags=["Users"]
)

SECRET_KEY = "09d25e094faa6ca2556c818166b7a9563b93f7099f0f4caa6cf63b88e8d3e7"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="Login")

# Create a utility function to hash a password coming from the user.

# Hash a password

pwd_cxt = CryptContext(schemes=["argon2"], deprecated="auto")

def hash_password(password: str) -> str:
    return pwd_cxt.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_cxt.verify(plain_password, hashed_password)

# And another one to authenticate and return a user.
#----> In auth.py

@router.post("/")
# ShowUser expects fields: id, name, email, tasks. The returned dictionary does not match ShowUser.
# The API expects request body data in the format defined by the UserCreate schema.
#Request => just a var name

async def create_user(request: UserCreate):
    # request: UserCreate is a request body parameter
    # FastAPI automatically expects the body to match the UserCreate Pydantic model:
    user_count = await users_db.count_documents({})
     # If no users exist → make this admin
    role = "admin" if user_count == 0 else "user"

    user_dict = request.dict()
    user_dict["password"] = hash_password(request.password)
    user_dict["role"] = role
    user_dict["isApproved"] = True if role == "admin" else False

    result = await users_db.insert_one(user_dict)

    # Return in the format of ShowUser
    return ShowUser(
    id=str(result.inserted_id),
    name=user_dict["name"],
    email=user_dict["email"],
    role=role,
    tasks=[]
)



@router.get("/", response_model=List[ShowUser])
async def get_users():
    # Depends() for auth
    # Only authenticated users with a valid token can access this route.
    users = []

    cursor = users_db.find()
    async for user in cursor:
        # Fetch tasks for this user
        user_tasks = []
        tasks_cursor = tasks_db.find({"creator_id": ObjectId(user["_id"])})
        async for task in tasks_cursor:
            user_tasks.append(ShowTask(
                taskName=task["taskName"],
                completed=task.get("completed", False),
                createdAt=task.get("createdAt", datetime.utcnow())
            ))

        users.append(ShowUser(
             id=str(user["_id"]),   # if using MongoDB ObjectId
            name=user["name"],
            email=user["email"],
            role=user.get("role", "user"),
            tasks=user_tasks
        ))

    return users

@router.get("/me")
async def get_my_profile(current_user = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "role": current_user.role,
        "isApproved": current_user.isApproved
    }

@router.put("/update")
async def update_user(
    request: UserUpdate,  # or better create UserUpdate schema
    current_user = Depends(get_current_user)
):
    update_data = {}

    if request.name:
        update_data["name"] = request.name

    if request.email:
        update_data["email"] = request.email

    await users_db.update_one(
        {"_id": ObjectId(current_user.id)},
        {"$set": update_data}
    )

    return {"message": "Profile updated"}