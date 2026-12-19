from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from server.config.database import get_db
from server.middleware.auth import get_current_user
from server.models.user import User

from server.schemas.pet_health import (
    HealthCareRequest,
    HealthCareResponse,
    HealthHistoryResponse,
    CareScheduleListResponse
)

from server.services.pet_health_service import (
    HEALTHCARE_ACTIVITIES,
    perform_healthcare,
    get_health_history,
    get_care_schedules
)


router = APIRouter(
    prefix="/api/healthcare",
    tags=["Pet Healthcare"]
)


# ==========================================
# GET AVAILABLE HEALTHCARE ACTIVITIES
# ==========================================

@router.get("/activities")
def get_healthcare_activities():

    activities = []

    for care_type, activity in HEALTHCARE_ACTIVITIES.items():

        activities.append({
            "care_type": care_type,
            "care_name": activity["name"],
            "description": activity["description"],
            "experience_reward": activity["xp"],
            "simulation_interval_days": activity["interval_days"]
        })

    return {
        "success": True,
        "total_activities": len(activities),
        "activities": activities,
        "notice": (
            "These activities and schedules are part "
            "of a virtual pet simulation."
        )
    }


# ==========================================
# PERFORM HEALTHCARE ACTIVITY
# ==========================================

@router.post(
    "/{pet_id}/perform",
    response_model=HealthCareResponse
)
def perform_activity(
    pet_id: int,
    request: HealthCareRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return perform_healthcare(
        db=db,
        user_id=current_user.user_id,
        pet_id=pet_id,
        request=request
    )


# ==========================================
# GET HEALTHCARE HISTORY
# ==========================================

@router.get(
    "/{pet_id}/history",
    response_model=HealthHistoryResponse
)
def healthcare_history(
    pet_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return get_health_history(
        db=db,
        user_id=current_user.user_id,
        pet_id=pet_id
    )


# ==========================================
# GET UPCOMING CARE SCHEDULES
# ==========================================

@router.get(
    "/{pet_id}/schedules",
    response_model=CareScheduleListResponse
)
def healthcare_schedules(
    pet_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return get_care_schedules(
        db=db,
        user_id=current_user.user_id,
        pet_id=pet_id
    )