from datetime import datetime, timezone

from fastapi import HTTPException
from sqlalchemy.orm import Session

from server.models.user import User
from server.models.pet import Pet
from server.models.pet_stats import PetStats
from server.models.pet_personality import PetPersonality
from server.models.inventory import Inventory
from server.models.care_activity import CareActivity

from server.schemas.care import CareRequest


# ==========================================
# CARE ACTIVITY CONFIGURATION
# ==========================================

CARE_ACTIVITIES = {

    "feed": {
        "name": "Feeding",
        "item": "Puppy Food",
        "quantity": 1,
        "effects": {
            "hunger": -25,
            "happiness": 5
        },
        "xp": 5,
        "cooldown": 5
    },

    "drink": {
        "name": "Drinking",
        "item": "Water Bowl",
        "quantity": 0,
        "effects": {
            "thirst": -30
        },
        "xp": 3,
        "cooldown": 5
    },

    "sleep": {
        "name": "Sleeping",
        "item": "Pet Bed",
        "quantity": 0,
        "effects": {
            "energy": 30,
            "stress": -10
        },
        "xp": 5,
        "cooldown": 15
    },

    "play": {
        "name": "Playing",
        "item": "Tennis Ball",
        "quantity": 0,
        "effects": {
            "happiness": 15,
            "energy": -10,
            "hunger": 5,
            "thirst": 5,
            "bond": 3
        },
        "xp": 8,
        "cooldown": 8
    },

    "chew": {
        "name": "Chewing",
        "item": "Chew Toy",
        "quantity": 0,
        "effects": {
            "happiness": 10,
            "stress": -5,
            "bond": 2
        },
        "xp": 5,
        "cooldown": 10
    },

    "pet": {
        "name": "Petting",
        "item": None,
        "quantity": 0,
        "effects": {
            "happiness": 5,
            "bond": 2,
            "stress": -3
        },
        "xp": 2,
        "cooldown": 3
    },

    "walk": {
        "name": "Walking",
        "item": "Walking Leash",
        "quantity": 0,
        "effects": {
            "happiness": 15,
            "bond": 5,
            "energy": -15,
            "stress": -10,
            "hunger": 5,
            "thirst": 10,
            "cleanliness": -5
        },
        "xp": 15,
        "cooldown": 30
    },

    "groom": {
        "name": "Grooming",
        "item": "Hair Brush",
        "quantity": 0,
        "effects": {
            "cleanliness": 15,
            "happiness": 5,
            "bond": 3
        },
        "xp": 5,
        "cooldown": 6
    },

    "bathe": {
        "name": "Bathing",
        "item": "Pet Shampoo",
        "quantity": 1,
        "effects": {
            "cleanliness": 35,
            "happiness": 3
        },
        "xp": 10,
        "cooldown": 10
    }
}


STAT_FIELDS = [
    "hunger",
    "thirst",
    "happiness",
    "energy",
    "cleanliness",
    "health",
    "bond",
    "stress"
]


# ==========================================
# HELPER FUNCTIONS
# ==========================================

def clamp(value):

    return max(0, min(100, value))


def get_stats_snapshot(stats):

    return {
        field: getattr(stats, field)
        for field in STAT_FIELDS
    }


def calculate_level(experience):

    return 1 + (experience // 100)


# ==========================================
# AUTOMATIC STATISTICS DETERIORATION
# ==========================================

def update_elapsed_stats(stats, pet):

    now = datetime.now(timezone.utc)

    last_update = stats.last_calculated_at

    if last_update is None:

        stats.last_calculated_at = now
        return

    if last_update.tzinfo is None:

        last_update = last_update.replace(
            tzinfo=timezone.utc
        )

    elapsed_seconds = max(
        0,
        (now - last_update).total_seconds()
    )

    hours = min(
        int(elapsed_seconds // 3600),
        24
    )

    if hours < 1:
        return

    if not pet.vacation_mode:

        stats.hunger = clamp(
            stats.hunger + hours * 3
        )

        stats.thirst = clamp(
            stats.thirst + hours * 4
        )

        stats.happiness = clamp(
            stats.happiness - hours * 2
        )

        stats.energy = clamp(
            stats.energy - hours
        )

        stats.cleanliness = clamp(
            stats.cleanliness - hours
        )

                # Health deterioration
        if stats.hunger >= 90 or stats.thirst >= 90:

            stats.health = clamp(
                stats.health - hours
            )

            stats.stress = clamp(
                stats.stress + hours * 2
            )

        # Natural health recovery
        elif (
            stats.hunger <= 30
            and stats.thirst <= 30
            and stats.energy >= 60
            and stats.cleanliness >= 70
        ):

            stats.health = clamp(
                stats.health + hours * 2
            )

    stats.last_calculated_at = now
    stats.updated_at = now


# ==========================================
# PERFORM CARE ACTIVITY
# ==========================================

def perform_care(
    db: Session,
    user_id: int,
    pet_id: int,
    request: CareRequest
):

    try:

        # Verify pet ownership

        pet = db.query(Pet).filter(
            Pet.pet_id == pet_id,
            Pet.user_id == user_id,
            Pet.is_active.is_(True)
        ).with_for_update().first()

        if not pet:

            raise HTTPException(
                status_code=404,
                detail="Pet not found."
            )

        activity_type = request.activity_type

        activity = CARE_ACTIVITIES.get(
            activity_type
        )

        if not activity:

            raise HTTPException(
                status_code=400,
                detail="Invalid care activity."
            )

        # Get current pet statistics

        stats = db.query(PetStats).filter(
            PetStats.pet_id == pet_id
        ).with_for_update().first()

        if not stats:

            raise HTTPException(
                status_code=404,
                detail="Pet statistics not found."
            )

        now = datetime.now(timezone.utc)

        # Update statistics based on elapsed time

        update_elapsed_stats(stats, pet)

        # Chewing uses the existing play category

        database_activity = (
            "play"
            if activity_type == "chew"
            else activity_type
        )

        # Prevent rapid repeated activities

        last_activity = db.query(
            CareActivity
        ).filter(
            CareActivity.pet_id == pet_id,
            CareActivity.activity_type == database_activity
        ).order_by(
            CareActivity.performed_at.desc()
        ).first()

        if last_activity:

            elapsed = (
                now - last_activity.performed_at
            ).total_seconds()

            if elapsed < activity["cooldown"]:

                raise HTTPException(
                    status_code=429,
                    detail="Please wait before repeating this activity."
                )

        # Validate current pet needs

        if activity_type == "feed" and stats.hunger <= 5:

            raise HTTPException(
                status_code=400,
                detail="Your pet is already full."
            )

        if activity_type == "drink" and stats.thirst <= 5:

            raise HTTPException(
                status_code=400,
                detail="Your pet is not thirsty."
            )

        if activity_type in ["play", "walk"]:

            if stats.energy < 20:

                raise HTTPException(
                    status_code=400,
                    detail="Your pet needs some rest."
                )

        # Validate required inventory item

        item_name = activity["item"]

        remaining_quantity = None

        if item_name:

            inventory_item = db.query(
                Inventory
            ).filter(
                Inventory.user_id == user_id,
                Inventory.item_name == item_name
            ).with_for_update().first()

            required_quantity = max(
                1,
                activity["quantity"]
            )

            if (
                not inventory_item
                or inventory_item.quantity < required_quantity
            ):

                raise HTTPException(
                    status_code=400,
                    detail=f"Not enough {item_name}."
                )

            inventory_item.quantity -= activity["quantity"]

            inventory_item.updated_at = now

            remaining_quantity = inventory_item.quantity

        # Record statistics before activity

        stats_before = get_stats_snapshot(stats)

        effects = dict(activity["effects"])

        # Adjust petting reactions by body part

        if activity_type == "pet":

            if request.body_part in ["tail", "paws"]:

                effects = {
                    "happiness": -2,
                    "stress": 3
                }

        # Apply care effects

        for field, change in effects.items():

            current_value = getattr(stats, field)

            setattr(
                stats,
                field,
                clamp(current_value + change)
            )

        stats.updated_at = now

        # Update personality

        personality = db.query(
            PetPersonality
        ).filter(
            PetPersonality.pet_id == pet_id
        ).with_for_update().first()

        if personality:

            if activity_type in ["feed", "drink", "groom"]:

                personality.trust = clamp(
                    float(personality.trust) + 0.5
                )

            if activity_type == "pet":

                if request.body_part not in ["tail", "paws"]:

                    personality.trust = clamp(
                        float(personality.trust) + 1
                    )

                    personality.friendliness = clamp(
                        float(personality.friendliness) + 0.5
                    )

            if activity_type in ["play", "walk"]:

                personality.playfulness = clamp(
                    float(personality.playfulness) + 0.5
                )

            personality.updated_at = now

        # Award XP only when statistics improve

        stats_after = get_stats_snapshot(stats)

        lower_is_better = {
            "hunger",
            "thirst",
            "stress"
        }

        improved = any(
            (
                stats_after[field] < stats_before[field]
                if field in lower_is_better
                else stats_after[field] > stats_before[field]
            )
            for field in STAT_FIELDS
        )

        xp = activity["xp"] if improved else 0

        # Award coins using the existing XP reward

        coins_earned = xp

        if coins_earned > 0:

            db.query(User).filter(
                User.user_id == user_id
            ).update(
                {
                    User.coin_balance:
                        User.coin_balance + coins_earned
                },
                synchronize_session=False
            )

        pet.experience_points += xp

        pet.pet_level = calculate_level(
            pet.experience_points
        )

        pet.last_interaction_at = now
        pet.updated_at = now

        # Save activity history

        record = CareActivity(
            pet_id=pet_id,
            activity_type=database_activity,
            duration_seconds=request.duration_seconds,
            stats_before=stats_before,
            stats_after=stats_after,
            experience_earned=xp,
            activity_details={
                "original_activity": activity_type,
                "body_part": request.body_part,
                "inventory_item": item_name,
                "quantity_used": activity["quantity"]
            },
            performed_at=now
        )

        db.add(record)

        db.commit()

        return {
            "success": True,
            "message": (
                f"{activity['name']} completed successfully!"
            ),
            "activity_type": activity_type,
            "stats": stats_after,
            "experience_earned": xp,
            "coins_earned": coins_earned,
            "total_experience": pet.experience_points,
            "pet_level": pet.pet_level,
            "inventory_item": item_name,
            "remaining_quantity": remaining_quantity,
            "performed_at": now
        }

    except Exception:

        db.rollback()
        raise
