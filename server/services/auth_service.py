from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from server.models.user import User
from server.schemas.user import UserRegister, UserLogin

from server.utils.security import (
    hash_password,
    verify_password,
    create_access_token
)


# Used to reduce timing differences during failed logins
DUMMY_PASSWORD_HASH = hash_password(
    "NeuralPetDummyPassword123"
)


# Register a new user
def register_user(db: Session, user_data: UserRegister):

    existing_email = db.query(User).filter(
        User.email == user_data.email
    ).first()

    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email is already registered"
        )

    existing_username = db.query(User).filter(
        User.username == user_data.username
    ).first()

    if existing_username:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Username is already taken"
        )

    new_user = User(
        full_name=user_data.full_name,
        username=user_data.username,
        email=user_data.email,
        password_hash=hash_password(user_data.password),
        account_status="active"
    )

    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email or username is already registered"
        )

    access_token = create_access_token(new_user.user_id)

    return {
        "success": True,
        "message": "Registration successful",
        "access_token": access_token,
        "token_type": "bearer",
        "user": new_user
    }


# Login an existing user
def login_user(db: Session, login_data: UserLogin):

    user = db.query(User).filter(
        User.email == login_data.email
    ).first()

    if not user:
        verify_password(
            login_data.password,
            DUMMY_PASSWORD_HASH
        )

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    if not verify_password(
        login_data.password,
        user.password_hash
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    if user.account_status != "active":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account is inactive"
        )

    access_token = create_access_token(user.user_id)

    return {
        "success": True,
        "message": "Login successful",
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }