from datetime import datetime

from pydantic import (
    BaseModel,
    EmailStr,
    Field,
    ConfigDict,
    field_validator
)


# User registration schema
class UserRegister(BaseModel):

    full_name: str = Field(
        min_length=2,
        max_length=100
    )

    username: str = Field(
        min_length=3,
        max_length=50,
        pattern=r"^[a-zA-Z0-9_]+$"
    )

    email: EmailStr = Field(max_length=150)

    password: str = Field(
        min_length=8,
        max_length=128
    )

    @field_validator("full_name", mode="before")
    @classmethod
    def validate_name(cls, value):
        if isinstance(value, str):
            return value.strip()
        return value

    @field_validator("username", "email", mode="before")
    @classmethod
    def normalize_fields(cls, value):
        if isinstance(value, str):
            return value.strip().lower()
        return value

    @field_validator("password")
    @classmethod
    def validate_password(cls, value):

        if not any(char.isupper() for char in value):
            raise ValueError(
                "Password must contain an uppercase letter"
            )

        if not any(char.islower() for char in value):
            raise ValueError(
                "Password must contain a lowercase letter"
            )

        if not any(char.isdigit() for char in value):
            raise ValueError(
                "Password must contain a number"
            )

        return value


# User login schema
class UserLogin(BaseModel):

    email: EmailStr = Field(max_length=150)

    password: str = Field(
        min_length=1,
        max_length=128
    )

    @field_validator("email", mode="before")
    @classmethod
    def normalize_email(cls, value):
        if isinstance(value, str):
            return value.strip().lower()
        return value


# Safe user response schema
class UserResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    user_id: int
    full_name: str
    username: str
    email: EmailStr
    avatar_url: str | None = None
    account_status: str
    created_at: datetime
    updated_at: datetime


# Authentication response schema
class TokenResponse(BaseModel):

    success: bool = True
    message: str
    access_token: str
    token_type: str = "bearer"
    user: UserResponse