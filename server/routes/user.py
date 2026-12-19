from fastapi import APIRouter, Depends, status

from server.models.user import User
from server.schemas.user import UserResponse
from server.middleware.auth import get_current_user


router = APIRouter(
    prefix="/api/users",
    tags=["Users"]
)


# =====================================
# GET CURRENT USER PROFILE
# =====================================

@router.get(
    "/me",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK
)
def get_profile(
    current_user: User = Depends(get_current_user)
):

    return current_user