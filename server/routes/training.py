from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from server.config.database import get_db
from server.middleware.auth import get_current_user
from server.models.user import User

from server.schemas.training import (
    CommandResponse,
    StartTrainingRequest,
    TrainingSessionResponse,
    TrainingActionResponse,
    TrainingFeedbackRequest,
    TrainingFeedbackResponse,
    TrainingProgressResponse
)

from server.services.training_service import (
    get_available_commands,
    start_training,
    select_training_action,
    submit_training_feedback,
    finish_training,
    get_training_progress,
    get_active_training_session
)


router = APIRouter(
    prefix="/api/training",
    tags=["AI Training"]
)


# ==========================================
# GET AVAILABLE COMMANDS
# ==========================================

@router.get(
    "/{pet_id}/commands",
    response_model=list[CommandResponse]
)
def available_commands(
    pet_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return get_available_commands(
        db=db,
        user_id=current_user.user_id,
        pet_id=pet_id
    )


# ==========================================
# START TRAINING SESSION
# ==========================================

@router.post(
    "/{pet_id}/start",
    response_model=TrainingSessionResponse
)
def start_session(
    pet_id: int,
    request: StartTrainingRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return start_training(
        db=db,
        user_id=current_user.user_id,
        pet_id=pet_id,
        command_id=request.command_id
    )


# ==========================================
# AI SELECTS AN ACTION
# ==========================================

@router.post(
    "/session/{session_id}/attempt",
    response_model=TrainingActionResponse
)
def training_attempt(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return select_training_action(
        db=db,
        user_id=current_user.user_id,
        session_id=session_id
    )


# ==========================================
# SUBMIT OWNER FEEDBACK
# ==========================================

@router.post(
    "/session/{session_id}/feedback",
    response_model=TrainingFeedbackResponse
)
def training_feedback(
    session_id: int,
    request: TrainingFeedbackRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return submit_training_feedback(
        db=db,
        user_id=current_user.user_id,
        session_id=session_id,
        attempt_id=request.attempt_id,
        feedback=request.feedback
    )


# ==========================================
# FINISH TRAINING SESSION
# ==========================================

@router.post(
    "/session/{session_id}/finish",
    response_model=TrainingSessionResponse
)
def finish_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return finish_training(
        db=db,
        user_id=current_user.user_id,
        session_id=session_id
    )


# ==========================================
# GET AI LEARNING PROGRESS
# ==========================================

@router.get(
    "/{pet_id}/progress",
    response_model=TrainingProgressResponse
)
def learning_progress(
    pet_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return get_training_progress(
        db=db,
        user_id=current_user.user_id,
        pet_id=pet_id
    )

# ==========================================
# RECOVER ACTIVE TRAINING SESSION
# ==========================================

@router.get("/{pet_id}/active-session")
def recover_active_session(
    pet_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return get_active_training_session(
        db=db,
        user_id=current_user.user_id,
        pet_id=pet_id
    )
