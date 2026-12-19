from fastapi import HTTPException
from sqlalchemy.orm import Session

from server.models.user import User
from server.models.pet_species import PetSpecies
from server.models.pet_breed import PetBreed
from server.models.pet import Pet
from server.models.pet_stats import PetStats
from server.models.pet_personality import PetPersonality

from server.schemas.pet import PetAdopt

from server.services.inventory_service import (
    grant_starter_inventory
)


# ==========================================
# GET ALL PET SPECIES
# ==========================================

def get_species(db: Session):

    return db.query(PetSpecies).order_by(
        PetSpecies.species_id.asc()
    ).all()


# ==========================================
# GET BREEDS BY SPECIES
# ==========================================

def get_breeds(db: Session, species_id: int):

    species = db.query(PetSpecies).filter(
        PetSpecies.species_id == species_id
    ).first()

    if not species:
        raise HTTPException(
            status_code=404,
            detail="Pet species not found."
        )

    return db.query(PetBreed).filter(
        PetBreed.species_id == species_id
    ).order_by(
        PetBreed.breed_id.asc()
    ).all()


# ==========================================
# ADOPT A PET
# ==========================================

def adopt_pet(
    db: Session,
    user_id: int,
    pet_data: PetAdopt
):

    try:

        # Verify and lock the user

        user = db.query(User).filter(
            User.user_id == user_id
        ).with_for_update().first()

        if not user:
            raise HTTPException(
                status_code=404,
                detail="User not found."
            )

        # Check existing active pet

        existing_pet = db.query(Pet).filter(
            Pet.user_id == user_id,
            Pet.is_active.is_(True)
        ).first()

        if existing_pet:
            raise HTTPException(
                status_code=409,
                detail="You already have an active pet."
            )

        # Validate selected breed

        breed = db.query(PetBreed).filter(
            PetBreed.breed_id == pet_data.breed_id
        ).first()

        if not breed:
            raise HTTPException(
                status_code=404,
                detail="Pet breed not found."
            )

        if not breed.is_available:
            raise HTTPException(
                status_code=400,
                detail="This breed is not available yet."
            )

        # Validate species

        species = db.query(PetSpecies).filter(
            PetSpecies.species_id == breed.species_id
        ).first()

        if not species or not species.is_available:
            raise HTTPException(
                status_code=400,
                detail="This species is not available yet."
            )

        # Validate pet color

        available_colors = [
            "Golden",
            "Cream",
            "Dark Golden"
        ]

        if pet_data.color not in available_colors:
            raise HTTPException(
                status_code=400,
                detail="Invalid pet color selected."
            )

        # Validate pet name

        pet_name = pet_data.pet_name.strip()

        if not pet_name:
            raise HTTPException(
                status_code=400,
                detail="Pet name cannot be empty."
            )

        # Create new pet

        new_pet = Pet(
            user_id=user_id,
            breed_id=breed.breed_id,
            pet_name=pet_name,
            gender=pet_data.gender,
            color=pet_data.color,
            age_days=0,
            life_stage="baby",
            experience_points=0,
            pet_level=1,
            is_active=True,
            vacation_mode=False
        )

        db.add(new_pet)

        db.flush()

        # Initialize pet statistics

        pet_stats = PetStats(
            pet_id=new_pet.pet_id,
            hunger=20,
            happiness=80,
            energy=100,
            cleanliness=100,
            health=100,
            thirst=20,
            bond=10,
            stress=0
        )

        db.add(pet_stats)

        # Initialize pet personality

        pet_personality = PetPersonality(
            pet_id=new_pet.pet_id,
            friendliness=50,
            curiosity=50,
            playfulness=breed.base_playfulness,
            independence=50,
            obedience=10,
            adaptability=50,
            trust=20,
            sociability=50
        )

        db.add(pet_personality)

        # ==================================
        # AUTOMATIC STARTER KIT ALLOCATION
        # ==================================

        grant_starter_inventory(
            db,
            user_id
        )

        # Save all changes together

        db.commit()

        db.refresh(new_pet)
        db.refresh(pet_stats)
        db.refresh(pet_personality)

        return {
            "success": True,
            "message": (
                f"Congratulations! You have successfully "
                f"adopted {new_pet.pet_name}!"
            ),
            "data": {
                "pet": new_pet,
                "breed": breed,
                "stats": pet_stats,
                "personality": pet_personality
            }
        }

    except HTTPException:

        db.rollback()
        raise

    except Exception:

        db.rollback()
        raise


# ==========================================
# GET USER'S PETS
# ==========================================

def get_my_pets(
    db: Session,
    user_id: int
):

    return db.query(Pet).filter(
        Pet.user_id == user_id,
        Pet.is_active.is_(True)
    ).order_by(
        Pet.adopted_at.desc()
    ).all()


# ==========================================
# GET COMPLETE PET DETAILS
# ==========================================

def get_pet_details(
    db: Session,
    user_id: int,
    pet_id: int
):

    # Verify pet ownership

    pet = db.query(Pet).filter(
        Pet.pet_id == pet_id,
        Pet.user_id == user_id,
        Pet.is_active.is_(True)
    ).first()

    if not pet:
        raise HTTPException(
            status_code=404,
            detail="Pet not found."
        )

    # Get breed details

    breed = db.query(PetBreed).filter(
        PetBreed.breed_id == pet.breed_id
    ).first()

    # Get pet statistics

    stats = db.query(PetStats).filter(
        PetStats.pet_id == pet_id
    ).first()

    # Get pet personality

    personality = db.query(PetPersonality).filter(
        PetPersonality.pet_id == pet_id
    ).first()

    if not breed or not stats or not personality:

        raise HTTPException(
            status_code=500,
            detail="Pet profile is incomplete."
        )

    return {
        "pet": pet,
        "breed": breed,
        "stats": stats,
        "personality": personality
    }