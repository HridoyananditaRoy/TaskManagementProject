import os
from datetime import datetime
import shutil
from unicodedata import name
from bson import ObjectId
from fastapi import FastAPI, UploadFile
from fastapi import APIRouter, Depends, HTTPException, File, Form
from ..oauth import get_current_user
from ..schemas import ApprovalForm
from ..db import users_db, approvals_db

router = APIRouter(
    prefix="/approval",
    tags=["Approval"]
)

# Form requires json body not request: Pydantic
@router.post("/create")
async def create_approval_form(
    # request:ApprovalForm,
    current_user = Depends(get_current_user),
    name: str = Form(...),
    email: str = Form(...),
    role: str = Form(...),
    message: str = Form(...),
    image: UploadFile = File(...)):

    existing = await approvals_db.find_one({"user_id": str(current_user.id)})

    if existing:
       raise HTTPException(status_code=400, detail="Approval already submitted")


    os.makedirs("uploads", exist_ok=True)
    file_location = f"uploads/{image.filename}"

    with open(file_location, "wb") as buffer:
        shutil.copyfileobj(image.file, buffer)

    approval = {
        "name": name,
        "email": email,
        "role": role,
        "image": file_location,
        "message": message,
        "createdAt": datetime.utcnow(),
        "user_id": str(current_user.id)
    }

    result = await approvals_db.insert_one(approval)

    return {
        "id": str(result.inserted_id),
        "name": approval["name"],
        "email": approval["email"],
        "role": approval["role"],
        "image": approval["image"],
        "message": approval["message"],
        "createdAt": approval["createdAt"],
    }


@router.get("/get")
async def get_approval_forms(current_user = Depends(get_current_user)):

    approval = await users_db.find_one({"_id": ObjectId(current_user.id)})

    if not approval:
        raise HTTPException(status_code=404, detail="No approval form found")

    return {
        "name": approval.get("name", ""),
        "email": approval.get("email", ""),
        "role": approval.get("role", "user")
    }


@router.get("/all")
async def get_all_approvals(current_user = Depends(get_current_user)):

    # Only admin can access
    user = await users_db.find_one({"_id": ObjectId(current_user.id)})

    if not user or user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")

    approvals = []
    async for approval in approvals_db.find():
        approval["id"] = str(approval["_id"])
        del approval["_id"]
        approvals.append(approval)

    return approvals