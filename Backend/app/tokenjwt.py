from fastapi import HTTPException, status
from datetime import datetime, timedelta, timezone
from jose import jwt, JWTError
# from token import ACCESS_TOKEN_EXPIRE_MINUTES, create_access_token
from . import schemas # type: ignore


ACCESS_TOKEN_EXPIRE_MINUTES = 30  # or however long you want the token to last
SECRET_KEY = "hjgfhsghsjgfwhf67767hjjbhfbahefvhbhbhjb5675675kjnhlihlijhlhj"
ALGORITHM = "HS256"


def create_access_token(data: dict, expires_delta: timedelta | None = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=15)
    to_encode.update({"exp": expire, "sub": str(data.get("sub"))})  # user_id goes here)
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def verify_token(token: str, credentials_exception):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])

        email: str = payload.get("sub")
        role: str = payload.get("role")
        isApproved: bool = payload.get("isApproved")

        if email is None:
            raise credentials_exception

        token_data = schemas.TokenData(
            email=email,
            role=role,
            isApproved=isApproved
        )

        return token_data

    except JWTError:
        raise credentials_exception