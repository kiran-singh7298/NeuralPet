from datetime import datetime, timezone
from decimal import Decimal

from fastapi import HTTPException
from sqlalchemy.orm import Session

from ai_engine.q_learning import QLearningAgent

from server.models.user import User
from server.models.pet import Pet
from server.models.pet_breed import PetBreed
from server.models.pet_stats import PetStats
from server.models.pet_personality import PetPersonality
from server.models.inventory import Inventory

from server.models.training import (
    PetCommand,
    TrainingSession,
    TrainingAttempt,
    LearnedBehavior
)


agent = QLearningAgent()


AVAILABLE_ACTIONS = [
    "sit",
    "stay",
    "come",
    "lie_down",
    "shake",
    "fetch",
    "roll_over",
    "spin",
    "jump",
    "bark"
]


# ==========================================
# HELPER FUNCTIONS
# ==========================================

def clamp(value):

    return max(0, min(100, value))


def get_owned_pet(db, user_id, pet_id, lock=False):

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


def get_owned_session(db, user_id, session_id):

    session = db.query(TrainingSession).filter(
        TrainingSession.session_id == session_id
    ).first()

    if not session:

        raise HTTPException(
            status_code=404,
            detail="Training session not found."
        )

    pet = get_owned_pet(
        db,
        user_id,
        session.pet_id,
        lock=True
    )

    session = db.query(TrainingSession).filter(
        TrainingSession.session_id == session_id
    ).populate_existing().with_for_update().first()

    return session, pet


def get_command_totals(db, pet_id, command_id):

    sessions = db.query(TrainingSession).filter(
        TrainingSession.pet_id == pet_id,
        TrainingSession.command_id == command_id
    ).all()

    total = sum(s.total_attempts for s in sessions)

    successful = sum(
        s.successful_attempts for s in sessions
    )

    failed = sum(
        s.failed_attempts for s in sessions
    )

    return total, successful, failed


# ==========================================
# GET AVAILABLE COMMANDS
# ==========================================

def get_available_commands(db, user_id, pet_id):

    pet = get_owned_pet(db, user_id, pet_id)

    breed = db.query(PetBreed).filter(
        PetBreed.breed_id == pet.breed_id
    ).first()

    if not breed:

        raise HTTPException(
            status_code=404,
            detail="Pet breed not found."
        )

    return db.query(PetCommand).filter(
        PetCommand.species_id == breed.species_id,
        PetCommand.is_available.is_(True)
    ).order_by(
        PetCommand.command_id.asc()
    ).all()


# ==========================================
# START TRAINING SESSION
# ==========================================

def start_training(
    db: Session,
    user_id: int,
    pet_id: int,
    command_id: int
):

    try:

        pet = get_owned_pet(
            db, user_id, pet_id, lock=True
        )

        commands = get_available_commands(
            db, user_id, pet_id
        )

        command = next(
            (
                c for c in commands
                if c.command_id == command_id
            ),
            None
        )

        if not command:

            raise HTTPException(
                status_code=404,
                detail="Command not available."
            )

        existing = db.query(TrainingSession).filter(
            TrainingSession.pet_id == pet_id,
            TrainingSession.session_status == "in_progress"
        ).first()

        if existing:

            if existing.command_id == command_id:
                db.commit()
                return existing

            raise HTTPException(
                status_code=409,
                detail="Finish the current training session first."
            )

        session = TrainingSession(
            pet_id=pet.pet_id,
            command_id=command_id,
            total_attempts=0,
            successful_attempts=0,
            failed_attempts=0,
            total_reward=0,
            session_status="in_progress"
        )

        db.add(session)
        db.commit()
        db.refresh(session)

        return session

    except Exception:

        db.rollback()
        raise


# ==========================================
# AI SELECTS AN ACTION
# ==========================================

def select_training_action(
    db: Session,
    user_id: int,
    session_id: int
):

    try:

        session, pet = get_owned_session(
            db, user_id, session_id
        )

        if session.session_status != "in_progress":

            raise HTTPException(
                status_code=400,
                detail="Training session is not active."
            )

        pending = db.query(TrainingAttempt).filter(
            TrainingAttempt.session_id == session_id,
            TrainingAttempt.is_terminal.is_(False)
        ).first()

        if pending:

            raise HTTPException(
                status_code=409,
                detail=(
                    f"Provide feedback for attempt "
                    f"{pending.attempt_id} first."
                )
            )

        command = db.query(PetCommand).filter(
            PetCommand.command_id == session.command_id
        ).first()

        if not command or not command.animation_name:

            raise HTTPException(
                status_code=400,
                detail="Command animation is unavailable."
            )

        stats = db.query(PetStats).filter(
            PetStats.pet_id == pet.pet_id
        ).with_for_update().first()

        if not stats or stats.energy < 10:

            raise HTTPException(
                status_code=400,
                detail="Your pet needs rest before training."
            )

        state_key = (
            f"command:{command.animation_name}"
        )

        behaviors = db.query(LearnedBehavior).filter(
            LearnedBehavior.pet_id == pet.pet_id,
            LearnedBehavior.command_id == command.command_id,
            LearnedBehavior.state_key == state_key
        ).all()

        q_values = {
            behavior.action_name: behavior.q_value
            for behavior in behaviors
        }

        total, _, _ = get_command_totals(
            db,
            pet.pet_id,
            command.command_id
        )

        # Keep the initial training action space small

        actions = list(dict.fromkeys([
            command.animation_name,
            "sit",
            "stay",
            "jump"
        ]))

        selection = agent.select_action(
            available_actions=actions,
            q_values=q_values,
            total_attempts=total
        )

        selected_action = selection["action"]

        is_correct = (
            selected_action == command.animation_name
        )

        attempt = TrainingAttempt(
            session_id=session_id,
            state_before=state_key,
            selected_action=selected_action,
            reward=0.0,
            state_after="pending_feedback",
            q_value_before=q_values.get(
                selected_action, 0.0
            ),
            q_value_after=q_values.get(
                selected_action, 0.0
            ),
            is_successful=is_correct,
            is_terminal=False,
            feedback_type="none"
        )

        db.add(attempt)
        db.commit()
        db.refresh(attempt)

        return {
            "success": True,
            "session_id": session_id,
            "attempt_id": attempt.attempt_id,
            "command_name": command.command_name,
            "selected_action": selected_action,
            "strategy": selection["strategy"],
            "epsilon": selection["epsilon"],
            "is_correct": is_correct,
            "message": (
                f"{pet.pet_name} performs "
                f"{selected_action.replace('_', ' ')}."
            )
        }

    except Exception:

        db.rollback()
        raise


# ==========================================
# PROCESS OWNER FEEDBACK AND LEARN
# ==========================================

def submit_training_feedback(
    db: Session,
    user_id: int,
    session_id: int,
    attempt_id: int,
    feedback: str
):

    try:

        session, pet = get_owned_session(
            db, user_id, session_id
        )

        if session.session_status != "in_progress":

            raise HTTPException(
                status_code=400,
                detail="Training session is not active."
            )

        attempt = db.query(TrainingAttempt).filter(
            TrainingAttempt.attempt_id == attempt_id,
            TrainingAttempt.session_id == session_id
        ).with_for_update().first()

        if not attempt:

            raise HTTPException(
                status_code=404,
                detail="Training attempt not found."
            )

        if attempt.is_terminal:

            raise HTTPException(
                status_code=409,
                detail="Feedback has already been submitted."
            )

        if feedback not in ["treat", "praise", "none"]:

            raise HTTPException(
                status_code=400,
                detail="Invalid feedback."
            )

        if not attempt.is_successful and feedback != "none":

            raise HTTPException(
                status_code=400,
                detail=(
                    "Use no reward for an incorrect action."
                )
            )

        now = datetime.now(timezone.utc)

        remaining_treats = None

        # Consume training treats when rewarded

        if feedback == "treat":

            treats = db.query(Inventory).filter(
                Inventory.user_id == user_id,
                Inventory.item_name == "Training Treats"
            ).with_for_update().first()

            if not treats or treats.quantity < 1:

                raise HTTPException(
                    status_code=400,
                    detail="No training treats available. Use praise."
                )

            treats.quantity -= 1
            treats.updated_at = now

            remaining_treats = treats.quantity

        # Find or initialize learned behavior

        behavior = db.query(LearnedBehavior).filter(
            LearnedBehavior.pet_id == pet.pet_id,
            LearnedBehavior.command_id == session.command_id,
            LearnedBehavior.state_key == attempt.state_before,
            LearnedBehavior.action_name == attempt.selected_action
        ).with_for_update().first()

        if not behavior:

            behavior = LearnedBehavior(
                pet_id=pet.pet_id,
                command_id=session.command_id,
                state_key=attempt.state_before,
                action_name=attempt.selected_action,
                q_value=0.0,
                times_selected=0,
                cumulative_reward=0.0
            )

            db.add(behavior)

        # Calculate reinforcement learning reward

        reward = agent.calculate_reward(
            is_correct=attempt.is_successful,
            feedback=feedback
        )

        old_q = behavior.q_value

        new_q = agent.update_q_value(
            current_q=old_q,
            reward=reward,
            next_max_q=0.0,
            is_terminal=True
        )

        # Persist learned behavior

        behavior.q_value = new_q
        behavior.times_selected += 1
        behavior.cumulative_reward += reward
        behavior.last_trained_at = now

        # Complete training attempt

        attempt.reward = reward
        attempt.q_value_before = old_q
        attempt.q_value_after = new_q
        attempt.feedback_type = feedback
        attempt.state_after = "completed"
        attempt.is_terminal = True

        # Update training session

        session.total_attempts += 1

        if attempt.is_successful:

            session.successful_attempts += 1

        else:

            session.failed_attempts += 1

        session.total_reward += Decimal(str(reward))

        # Update pet statistics

        stats = db.query(PetStats).filter(
            PetStats.pet_id == pet.pet_id
        ).with_for_update().first()

        if stats:

            stats.energy = clamp(stats.energy - 2)

            if reward > 0:

                stats.happiness = clamp(
                    stats.happiness + 3
                )

                stats.bond = clamp(
                    stats.bond + 1
                )

            stats.updated_at = now

        # Update pet personality

        personality = db.query(PetPersonality).filter(
            PetPersonality.pet_id == pet.pet_id
        ).with_for_update().first()

        if personality and reward > 0:

            personality.obedience = clamp(
                float(personality.obedience) + 1
            )

            personality.trust = clamp(
                float(personality.trust) + 0.5
            )

            personality.updated_at = now

        # Award experience

        xp = 5 if reward > 0 else 0

        # Award coins for successful rewarded training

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

        pet.pet_level = (
            1 + pet.experience_points // 100
        )

        pet.last_interaction_at = now
        pet.updated_at = now

        db.flush()

        total, successful, failed = get_command_totals(
            db,
            pet.pet_id,
            session.command_id
        )

        mastery = agent.calculate_mastery(
            successful,
            total
        )

        result = {
            "success": True,
            "message": "Training feedback saved successfully!",
            "attempt_id": attempt_id,
            "selected_action": attempt.selected_action,
            "is_successful": attempt.is_successful,
            "feedback_type": feedback,
            "reward": reward,
            "q_value_before": old_q,
            "q_value_after": new_q,
            "total_attempts": total,
            "successful_attempts": successful,
            "failed_attempts": failed,
            "mastery_percentage": mastery,
            "experience_earned": xp,
            "coins_earned": coins_earned,
            "pet_level": pet.pet_level,
            "remaining_treats": remaining_treats
        }

        db.commit()

        return result

    except Exception:

        db.rollback()
        raise


# ==========================================
# FINISH TRAINING SESSION
# ==========================================

def finish_training(
    db: Session,
    user_id: int,
    session_id: int
):

    try:

        session, pet = get_owned_session(
            db, user_id, session_id
        )

        if session.session_status != "in_progress":

            return session

        pending = db.query(TrainingAttempt).filter(
            TrainingAttempt.session_id == session_id,
            TrainingAttempt.is_terminal.is_(False)
        ).all()

        # Discard unfinished attempts

        for attempt in pending:

            db.delete(attempt)

        session.session_status = "completed"

        session.ended_at = datetime.now(timezone.utc)

        db.commit()
        db.refresh(session)

        return session

    except Exception:

        db.rollback()
        raise


# ==========================================
# GET COMPLETE LEARNING PROGRESS
# ==========================================

def get_training_progress(
    db: Session,
    user_id: int,
    pet_id: int
):

    commands = get_available_commands(
        db,
        user_id,
        pet_id
    )

    progress = []

    mastered_commands = 0

    total_training_attempts = 0

    total_mastery = 0.0

    for command in commands:

        total, successful, failed = get_command_totals(
            db,
            pet_id,
            command.command_id
        )

        success_rate = (
            round(successful / total * 100, 2)
            if total > 0
            else 0.0
        )

        mastery = agent.calculate_mastery(
            successful,
            total
        )

        is_mastered = (
            total >= 10 and mastery >= 80
        )

        if is_mastered:

            mastered_commands += 1

        behaviors = db.query(LearnedBehavior).filter(
            LearnedBehavior.pet_id == pet_id,
            LearnedBehavior.command_id == command.command_id
        ).order_by(
            LearnedBehavior.q_value.desc()
        ).all()

        progress.append({
            "command_id": command.command_id,
            "command_name": command.command_name,
            "total_attempts": total,
            "successful_attempts": successful,
            "failed_attempts": failed,
            "success_rate": success_rate,
            "mastery_percentage": mastery,
            "current_epsilon": agent.get_epsilon(total),
            "is_mastered": is_mastered,
            "learned_behaviors": behaviors
        })

        total_training_attempts += total

        total_mastery += mastery

    overall_mastery = (
        round(total_mastery / len(commands), 2)
        if commands
        else 0.0
    )

    return {
        "success": True,
        "pet_id": pet_id,
        "total_commands": len(commands),
        "mastered_commands": mastered_commands,
        "total_attempts": total_training_attempts,
        "overall_mastery": overall_mastery,
        "commands": progress
    }

# ==========================================
# RECOVER ACTIVE TRAINING SESSION
# ==========================================

def get_active_training_session(
    db: Session,
    user_id: int,
    pet_id: int
):

    get_owned_pet(
        db, user_id, pet_id, lock=True
    )

    session = db.query(TrainingSession).filter(
        TrainingSession.pet_id == pet_id,
        TrainingSession.session_status == "in_progress"
    ).first()

    if not session:

        return {
            "success": True,
            "session": None,
            "pending_attempt": None
        }

    command = db.query(PetCommand).filter(
        PetCommand.command_id == session.command_id
    ).first()

    pending = db.query(TrainingAttempt).filter(
        TrainingAttempt.session_id == session.session_id,
        TrainingAttempt.is_terminal.is_(False)
    ).first()

    pending_data = None

    if pending:

        total, _, _ = get_command_totals(
            db,
            pet_id,
            session.command_id
        )

        pending_data = {
            "success": True,
            "session_id": session.session_id,
            "attempt_id": pending.attempt_id,
            "command_name": command.command_name,
            "selected_action": pending.selected_action,
            "strategy": "recovered",
            "epsilon": agent.get_epsilon(total),
            "is_correct": pending.is_successful,
            "message": "Unfinished training attempt recovered."
        }

    return {
        "success": True,
        "session": {
            "session_id": session.session_id,
            "pet_id": session.pet_id,
            "command_id": session.command_id,
            "total_attempts": session.total_attempts,
            "successful_attempts": session.successful_attempts,
            "failed_attempts": session.failed_attempts,
            "total_reward": float(session.total_reward),
            "session_status": session.session_status,
            "started_at": session.started_at,
            "ended_at": session.ended_at
        },
        "pending_attempt": pending_data
    }

