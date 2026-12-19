from datetime import datetime, timezone, timedelta

from fastapi import HTTPException
from sqlalchemy.orm import Session

from server.models.pet import Pet
from server.models.pet_stats import PetStats

from server.models.pet_health import (
    PetHealthRecord,
    PetCareSchedule
)

from server.schemas.pet_health import HealthCareRequest


# ==========================================
# SIMULATED HEALTHCARE CONFIGURATION
# ==========================================

HEALTHCARE_ACTIVITIES = {

    "vaccination": {
        "name": "Routine Vaccination",
        "description": "Simulated preventive healthcare.",
        "health": 10,
        "cleanliness": 0,
        "happiness": -2,
        "xp": 25,
        "interval_days": 30
    },

    "deworming": {
        "name": "Routine Deworming",
        "description": "Simulated parasite prevention.",
        "health": 8,
        "cleanliness": 0,
        "happiness": -2,
        "xp": 20,
        "interval_days": 14
    },

    "health_check": {
        "name": "General Health Checkup",
        "description": "Review your pet's current health.",
        "health": 0,
        "cleanliness": 0,
        "happiness": 0,
        "xp": 10,
        "interval_days": 7
    },

    "brushing": {
        "name": "Hair Brushing",
        "description": "Brush your pet's coat.",
        "health": 0,
        "cleanliness": 15,
        "happiness": 5,
        "xp": 5,
        "interval_days": 1
    },

    "bathing": {
        "name": "Bathing",
        "description": "Clean your pet's coat.",
        "health": 0,
        "cleanliness": 35,
        "happiness": 3,
        "xp": 10,
        "interval_days": 7
    },

    "teeth_cleaning": {
        "name": "Teeth Cleaning",
        "description": "Practice dental hygiene.",
        "health": 2,
        "cleanliness": 5,
        "happiness": 0,
        "xp": 8,
        "interval_days": 1
    },

    "nail_trimming": {
        "name": "Nail Trimming",
        "description": "Maintain comfortable nail length.",
        "health": 0,
        "cleanliness": 5,
        "happiness": -1,
        "xp": 8,
        "interval_days": 14
    }
}


# ==========================================
# KEEP STATISTICS BETWEEN 0 AND 100
# ==========================================

def clamp(value):

    return max(0, min(100, value))


# ==========================================
# VERIFY PET OWNERSHIP
# ==========================================

def get_owned_pet(
    db: Session,
    user_id: int,
    pet_id: int,
    lock: bool = False
):

    query = db.query(Pet).filter(
        Pet.pet_id == pet_id,
        Pet.user_id == user_id,
        Pet.is_active.is_(True)
    )

    if lock:
        query = query.with_for_update()

    pet = query.first()

    if not pet:
        raise HTTPException(
            status_code=404,
            detail="Pet not found."
        )

    return pet


# ==========================================
# PERFORM HEALTHCARE ACTIVITY
# ==========================================

def perform_healthcare(
    db: Session,
    user_id: int,
    pet_id: int,
    request: HealthCareRequest
):

    try:

        pet = get_owned_pet(
            db,
            user_id,
            pet_id,
            lock=True
        )

        activity = HEALTHCARE_ACTIVITIES.get(
            request.care_type
        )

        if not activity:
            raise HTTPException(
                status_code=400,
                detail="Invalid healthcare activity."
            )

        stats = db.query(PetStats).filter(
            PetStats.pet_id == pet_id
        ).with_for_update().first()

        if not stats:
            raise HTTPException(
                status_code=404,
                detail="Pet statistics not found."
            )

        now = datetime.now(timezone.utc)

        # Find an existing pending reminder

        schedule = db.query(
            PetCareSchedule
        ).filter(
            PetCareSchedule.pet_id == pet_id,
            PetCareSchedule.care_type == request.care_type,
            PetCareSchedule.status == "pending"
        ).order_by(
            PetCareSchedule.due_at.desc()
        ).first()

        # Prevent repeated activities for unlimited XP

        if schedule and schedule.due_at > now:

            raise HTTPException(
                status_code=400,
                detail=(
                    f"{activity['name']} is not due yet. "
                    f"Next scheduled date: "
                    f"{schedule.due_at.isoformat()}"
                )
            )

        health_before = stats.health

        # Update pet statistics

        stats.health = clamp(
            stats.health + activity["health"]
        )

        stats.cleanliness = clamp(
            stats.cleanliness + activity["cleanliness"]
        )

        stats.happiness = clamp(
            stats.happiness + activity["happiness"]
        )

        stats.updated_at = now

        # Award experience points

        xp = activity["xp"]

        pet.experience_points += xp
        pet.last_interaction_at = now
        pet.updated_at = now

        # Calculate next simulated care date

        next_due = now + timedelta(
            days=activity["interval_days"]
        )

        # Save healthcare record

        record = PetHealthRecord(
            pet_id=pet_id,
            care_type=request.care_type,
            care_name=activity["name"],
            description=activity["description"],
            health_before=health_before,
            health_after=stats.health,
            experience_earned=xp,
            performed_at=now,
            next_due_at=next_due,
            notes=request.notes
        )

        db.add(record)

        # Complete previous pending reminders

        db.query(PetCareSchedule).filter(
            PetCareSchedule.pet_id == pet_id,
            PetCareSchedule.care_type == request.care_type,
            PetCareSchedule.status == "pending"
        ).update(
            {
                "status": "completed",
                "completed_at": now
            },
            synchronize_session=False
        )

        # Create next care reminder

        new_schedule = PetCareSchedule(
            pet_id=pet_id,
            care_type=request.care_type,
            care_name=activity["name"],
            due_at=next_due,
            status="pending",
            reminder_enabled=True
        )

        db.add(new_schedule)

        db.commit()

        db.refresh(record)
        db.refresh(stats)

        return {
            "success": True,
            "message": (
                f"{activity['name']} completed successfully!"
            ),
            "record": record,
            "health": stats.health,
            "cleanliness": stats.cleanliness,
            "happiness": stats.happiness,
            "experience_earned": xp
        }

    except HTTPException:

        db.rollback()
        raise

    except Exception:

        db.rollback()
        raise


# ==========================================
# GET HEALTHCARE HISTORY
# ==========================================

def get_health_history(
    db: Session,
    user_id: int,
    pet_id: int
):

    get_owned_pet(
        db,
        user_id,
        pet_id
    )

    records = db.query(
        PetHealthRecord
    ).filter(
        PetHealthRecord.pet_id == pet_id
    ).order_by(
        PetHealthRecord.performed_at.desc()
    ).all()

    return {
        "success": True,
        "total_records": len(records),
        "records": records
    }


# ==========================================
# GET UPCOMING CARE SCHEDULES
# ==========================================

def get_care_schedules(
    db: Session,
    user_id: int,
    pet_id: int
):

    get_owned_pet(
        db,
        user_id,
        pet_id
    )

    schedules = db.query(
        PetCareSchedule
    ).filter(
        PetCareSchedule.pet_id == pet_id,
        PetCareSchedule.status == "pending"
    ).order_by(
        PetCareSchedule.due_at.asc()
    ).all()

    return {
        "success": True,
        "total_schedules": len(schedules),
        "schedules": schedules
    }