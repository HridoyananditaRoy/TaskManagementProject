from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from datetime import datetime,timedelta

from ..schemas import ForgotPasswordRequest, ResetPasswordRequest
from ..db import users_db, tasks_db, notifications_db
from .users import hash_password, verify_password
from ..tokenjwt import create_access_token, verify_token
from ..oauth import get_current_user
from jose import JWTError, jwt



ACCESS_TOKEN_EXPIRE_MINUTES = 60*24  # or however long you want the token to last
SECRET_KEY = "hjgfhsghsjgfwhf67767hjjbhfbahefvhbhbhjb5675675kjnhlihlijhlhj"
ALGORITHM = "HS256"



router = APIRouter(
    tags=["Authentication"]
)


@router.post("/login")
#•	OAuth2PasswordRequestForm is a dependency.
# •	FastAPI automatically reads the form fields username and password from the request.
# •	You don’t call it yourself—FastAPI does that for you.

async def login(request:OAuth2PasswordRequestForm = Depends()):
    user = await users_db.find_one(
        {"email": request.username}
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    # if user.get("isApproved") is False:
    #     raise HTTPException(
    #         status_code=403,
    #         detail="User not approved yet"
    #     )

    if not verify_password(request.password, user["password"]):
        raise HTTPException(
            status_code=401,
            detail="Invalid password"
        )
    

    
    # Generate jwt token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES) 
    # access_token_expires = timedelta(minutes=15) # default expiration time
    access_token = create_access_token( # type: ignore
        # access_token is a string, we need to pass a dict to create_access_token function
        # we can pass any data we want, but we will pass the email of the user as the subject of the token
        # the subject is a standard claim in JWT, it is used to identify the user for whom the token is issued
        data={"sub": user["email"],
              "user_id": str(user["_id"]),
               "role": user.get("role","user"),
               "isApproved" : user.get("isApproved", False)}, expires_delta=access_token_expires
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": str(user["_id"]),
            "name": user["name"],
            "email": user["email"],
            "role":user.get("role","user"),
            "isApproved": user.get("isApproved", False)
        }
    }


@router.post("/logout")
def logout():
    return {"message": "Logged out"}
 

@router.post("/forgot-password")
async def forgot_password(request: ForgotPasswordRequest):
    user = await users_db.find_one({"email": request.email})
    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )
    
    # Delete old password reset notifications
    await notifications_db.delete_many({
        "user_id": str(user["_id"]),
        "type": "password_reset"
    })

    # Generate a password reset token (for simplicity, using a random string here)
    reset_token = create_access_token(data = {"sub": user["email"], "type": "reset"}, expires_delta=timedelta(minutes=10))
    # In a real application, you would send this token to the user's email address
    # For this example, we'll just return the token in the response

    # Store the reset token in the database
    #  (you would typically want to associate this with the user and have an expiration time)

    await users_db.update_one({
        "email": request.email
    }, {
        "$set": {
              "reset_token": reset_token,
              "reset_token_expiry": datetime.utcnow() + timedelta(minutes=10)
        }
    })


    # create in-app notification with the link
    await notifications_db.insert_one({
    "user_id": str(user["_id"]),
    "message": f"Password reset link: http://localhost:5173/reset-password?token={reset_token}",
    "type": "password_reset",
    "read": False,
    "created_at": datetime.utcnow()
})

    return {"message": "Password reset notification sent"}


@router.get("/notifications")
async def get_notifications(current_user = Depends(get_current_user)):
    
    #    anyone can fetch any user's notifications. Better approach:
    # Use JWT token to get current user.
    user_id = current_user.id  # Assuming the token contains the user's id as the subject
   
    notifications = await notifications_db.find(
        {"user_id": user_id}
        ).to_list(length=None)
    
    # Need to convert ObjectId to string for the id field in notifications
    for notification in notifications:
        notification["id"] = str(notification["_id"])
        del notification["_id"]
    
    return {"notifications": notifications}


@router.post("/reset-password")
async def reset_password(request: ResetPasswordRequest):
    token = request.token
    new_password = request.new_password

    # Now decode token and update password as before
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except JWTError:
        raise HTTPException(status_code=400, detail="Invalid token")

    if payload.get("type") != "reset":
        raise HTTPException(status_code=400, detail="Invalid reset token")

    email = payload.get("sub")
    user = await users_db.find_one({"email": email})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if user.get("reset_token") != token:
        raise HTTPException(status_code=400, detail="Invalid reset token")

    hashed_password = hash_password(new_password)
    await users_db.update_one(
        {"email": email},
        {
            "$set": {"password": hashed_password},
            "$unset": {"reset_token": "", "reset_token_expiry": ""}
        }
    )

    return {"message": "Password reset successful"}
