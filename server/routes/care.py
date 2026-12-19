from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from server.config.database import get_db
from server.middleware.auth import get_current_user

from server.models.user import User
from server.models.pet import Pet
from server.models.pet_stats import PetStats
from server.models.care_activity import CareActivity

from server.schemas.care import CareRequest, CareResponse

from server.services.care_service import (
    CARE_ACTIVITIES,
    perform_care,
    update_elapsed_stats,
    get_stats_snapshot
)


router = APIRouter(
    prefix="/api/care",
    tags=["Pet Care"]
)


# ==========================================
# AVAILABLE CARE ACTIVITIES
# ==========================================

@router.get("/activities")
def get_care_activities():

    return {
        "success": True,
        "total_activities": len(CARE_ACTIVITIES),
        "activities": [
            {
                "activity_type": activity_type,
                **activity
            }
            for activity_type, activity
            in CARE_ACTIVITIES.items()
        ]
    }


# ==========================================
# PERFORM CARE ACTIVITY
# ==========================================

@router.post(
    "/{pet_id}/perform",
    response_model=CareResponse
)
def perform_activity(
    pet_id: int,
    request: CareRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return perform_care(
        db=db,
        user_id=current_user.user_id,
        pet_id=pet_id,
        request=request
    )


# ==========================================
# GET CURRENT PET STATISTICS
# ==========================================

@router.get("/{pet_id}/stats")
def get_current_stats(
    pet_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    try:

        pet = db.query(Pet).filter(
            Pet.pet_id == pet_id,
            Pet.user_id == current_user.user_id,
            Pet.is_active.is_(True)
        ).with_for_update().first()

        if not pet:

            raise HTTPException(
                status_code=404,
                detail="Pet not found."
            )

        stats = db.query(PetStats).filter(
            PetStats.pet_id == pet_id
        ).with_for_update().first()

        if not stats:

            raise HTTPException(
                status_code=404,
                detail="Pet statistics not found."
            )

        update_elapsed_stats(stats, pet)

        result = {
            "success": True,
            "pet_id": pet.pet_id,
            "pet_name": pet.pet_name,
            "pet_level": pet.pet_level,
            "experience_points": pet.experience_points,
            "stats": get_stats_snapshot(stats)
        }

        db.commit()

        return result

    except Exception:

        db.rollback()
        raise


# ==========================================
# GET RECENT CARE HISTORY
# ==========================================

@router.get("/{pet_id}/history")
def get_care_history(
    pet_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    pet = db.query(Pet).filter(
        Pet.pet_id == pet_id,
        Pet.user_id == current_user.user_id,
        Pet.is_active.is_(True)
    ).first()

    if not pet:

        raise HTTPException(
            status_code=404,
            detail="Pet not found."
        )

    records = db.query(CareActivity).filter(
        CareActivity.pet_id == pet_id
    ).order_by(
        CareActivity.performed_at.desc()
    ).limit(50).all()

    return {
        "success": True,
        "total_records": len(records),
        "records": [
            {
                "activity_id": record.activity_id,
                "activity_type": record.activity_type,
                "duration_seconds": record.duration_seconds,
                "stats_before": record.stats_before,
                "stats_after": record.stats_after,
                "experience_earned": record.experience_earned,
                "activity_details": record.activity_details,
                "performed_at": record.performed_at
            }
            for record in records
        ]
    }