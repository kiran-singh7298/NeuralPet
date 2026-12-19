from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from server.config.database import get_db

from server.schemas.user import (
    UserRegister,
    UserLogin,
    TokenResponse
)

from server.services.auth_service import (
    register_user,
    login_user
)


router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"]
)


# =====================================
# USER REGISTRATION
# =====================================

@router.post(
    "/register",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED
)
def register(
    user_data: UserRegister,
    db: Session = Depends(get_db)
):
    return register_user(db, user_data)


# =====================================
# USER LOGIN
# =====================================

@router.post(
    "/login",
    response_model=TokenResponse,
    status_code=status.HTTP_200_OK
)
def login(
    login_data: UserLogin,
    db: Session = Depends(get_db)
):
    return login_user(db, login_data)