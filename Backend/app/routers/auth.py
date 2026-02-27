
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from ..schemas import Login
from datetime import timedelta
from ..db import users_db, tasks_db
from .users import verify_password
from ..tokenjwt import create_access_token, verify_token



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
 