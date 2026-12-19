from datetime import datetime
from typing import Literal

from pydantic import (
    BaseModel,
    Field,
    ConfigDict,
    field_validator
)


# Pet species response
class SpeciesResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    species_id: int
    species_name: str
    description: str | None = None
    care_difficulty: str
    image_url: str | None = None
    is_available: bool


# Pet breed response
class BreedResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    breed_id: int
    species_id: int
    breed_name: str
    description: str | None = None
    size_category: str
    base_energy: int
    base_playfulness: int
    base_trainability: int
    image_url: str | None = None
    model_path: str | None = None
    is_available: bool


# Pet adoption request
class PetAdopt(BaseModel):

    breed_id: int = Field(gt=0)

    pet_name: str = Field(
        min_length=2,
        max_length=50
    )

    gender: Literal["male", "female"]

    color: str = Field(
        default="Golden",
        min_length=2,
        max_length=50
    )

    @field_validator("pet_name", "color", mode="before")
    @classmethod
    def clean_text(cls, value):

        if isinstance(value, str):
            return value.strip()

        return value


# Pet statistics response
class PetStatsResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    hunger: int
    happiness: int
    energy: int
    cleanliness: int
    health: int
    thirst: int
    bond: int
    stress: int


# Pet personality response
class PetPersonalityResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    friendliness: float
    curiosity: float
    playfulness: float
    independence: float
    obedience: float
    adaptability: float
    trust: float
    sociability: float


# Individual pet response
class PetResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    pet_id: int
    user_id: int
    breed_id: int
    pet_name: str
    gender: str
    color: str | None = None
    age_days: int
    life_stage: str
    experience_points: int
    pet_level: int
    is_active: bool
    vacation_mode: bool
    adopted_at: datetime
    last_interaction_at: datetime


# Complete pet information
class PetDetailsResponse(BaseModel):

    pet: PetResponse
    breed: BreedResponse
    stats: PetStatsResponse
    personality: PetPersonalityResponse


# Successful adoption response
class AdoptionResponse(BaseModel):

    success: bool = True
    message: str
    data: PetDetailsResponse