from typing import Literal, Optional
from datetime import datetime

from pydantic import BaseModel, Field


CareType = Literal[
    "feed",
    "drink",
    "sleep",
    "play",
    "chew",
    "pet",
    "walk",
    "groom",
    "bathe"
]


class CareRequest(BaseModel):

    activity_type: CareType

    duration_seconds: int = Field(
        default=0,
        ge=0,
        le=3600
    )

    body_part: Optional[str] = Field(
        default=None,
        max_length=30
    )


class PetCareStats(BaseModel):

    hunger: int
    thirst: int
    happiness: int
    energy: int
    cleanliness: int
    health: int
    bond: int
    stress: int


class CareResponse(BaseModel):

    success: bool
    message: str

    activity_type: str

    stats: PetCareStats

    experience_earned: int
    total_experience: int
    pet_level: int

    inventory_item: Optional[str] = None
    remaining_quantity: Optional[int] = None

    performed_at: datetime