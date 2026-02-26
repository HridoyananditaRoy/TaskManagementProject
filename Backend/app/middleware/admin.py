from fastapi import APIRouter, Depends, HTTPException
from ..oauth import get_current_user

router = APIRouter()

# This is not a route, so no route or decorator @
def admin_required(current_user: dict = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )
    return current_user


def login_required(current_user=Depends(get_current_user)):
    return current_user


def approved_required(current_user=Depends(get_current_user)):
    if not current_user.get("isApproved"):
        raise HTTPException(status_code=403, detail="Approval required")
    return current_user