from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from .tokenjwt import verify_token
from .tokenjwt import ALGORITHM, SECRET_KEY
from . import db
from . import schemas
from . import tokenjwt

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/login") #Login or url from where fastapi will fetch the token from the user

async def get_current_user(data: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
   
    # Step 1: decode token
    token_data = verify_token(data, credentials_exception)

    # Step 2: find user in DB
    user = await db.users_db.find_one({"email": token_data.email})
    if not user:
        raise credentials_exception

    # Step 3: return full user info
    return schemas.ShowUser(
        id=str(user["_id"]),
        name=user["name"],
        email=user["email"],
        role=user.get("role", "user"),
        isApproved=user.get("isApproved", False)
    )

