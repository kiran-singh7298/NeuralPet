from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from server.config.database import get_db
from server.models.user import User
from server.middleware.auth import get_current_user

from server.schemas.pet import (
    SpeciesResponse,
    BreedResponse,
    PetAdopt,
    PetResponse,
    PetDetailsResponse,
    AdoptionResponse
)

from server.services.pet_service import (
    get_species,
    get_breeds,
    adopt_pet,
    get_my_pets,
    get_pet_details
)


router = APIRouter(
    prefix="/api/pets",
    tags=["Pets"]
)


# =====================================
# GET ALL PET SPECIES
# =====================================

@router.get(
    "/species",
    response_model=list[SpeciesResponse]
)
def list_species(
    db: Session = Depends(get_db)
):

    return get_species(db)


# =====================================
# GET BREEDS BY SPECIES
# =====================================

@router.get(
    "/species/{species_id}/breeds",
    response_model=list[BreedResponse]
)
def list_breeds(
    species_id: int,
    db: Session = Depends(get_db)
):

    return get_breeds(db, species_id)


# =====================================
# ADOPT A NEW PET
# =====================================

@router.post(
    "/adopt",
    response_model=AdoptionResponse,
    status_code=status.HTTP_201_CREATED
)
def adopt(
    pet_data: PetAdopt,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return adopt_pet(
        db,
        current_user.user_id,
        pet_data
    )


# =====================================
# GET CURRENT USER'S PETS
# =====================================

@router.get(
    "/my",
    response_model=list[PetResponse]
)
def my_pets(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return get_my_pets(
        db,
        current_user.user_id
    )


# =====================================
# GET COMPLETE PET DETAILS
# =====================================

@router.get(
    "/{pet_id}",
    response_model=PetDetailsResponse
)
def pet_details(
    pet_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return get_pet_details(
        db,
        current_user.user_id,
        pet_id
    )