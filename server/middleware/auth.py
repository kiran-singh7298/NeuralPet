from fastapi import Depends, HTTPException, status

from fastapi.security import (
    HTTPBearer,
    HTTPAuthorizationCredentials
)

from sqlalchemy.orm import Session

from server.config.database import get_db
from server.models.user import User
from server.utils.security import decode_access_token


# Bearer token authentication
security = HTTPBearer(auto_error=False)


# Get currently authenticated user
def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
    db: Session = Depends(get_db)
):

    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or expired authentication token",
        headers={"WWW-Authenticate": "Bearer"}
    )

    # Check whether a token was provided
    if credentials is None:
        raise credentials_exception

    # Decode JWT token
    payload = decode_access_token(
        credentials.credentials
    )

    if payload is None:
        raise credentials_exception

    # Extract user ID
    try:
        user_id = int(payload["sub"])

        if user_id <= 0:
            raise ValueError

    except (KeyError, ValueError, TypeError):
        raise credentials_exception

    # Find user in PostgreSQL
    user = db.query(User).filter(
        User.user_id == user_id
    ).first()

    if user is None:
        raise credentials_exception

    # Check account status
    if user.account_status != "active":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account is inactive"
        )

    return user