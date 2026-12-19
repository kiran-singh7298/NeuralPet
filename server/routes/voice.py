import logging

from fastapi import APIRouter, Depends, HTTPException

from server.middleware.auth import get_current_user
from server.models.user import User

from ai_engine.voice_recognition import recognize_voice_command


logger = logging.getLogger(__name__)


router = APIRouter(
    prefix="/api/voice",
    tags=["Voice Recognition"]
)


@router.post("/recognize")
def recognize_command(
    current_user: User = Depends(get_current_user)
):

    try:

        return recognize_voice_command(timeout=8)

    except FileNotFoundError:

        raise HTTPException(
            status_code=503,
            detail="Voice recognition model is unavailable."
        )

    except Exception:

        logger.exception("Voice recognition failed")

        raise HTTPException(
            status_code=503,
            detail=(
                "Unable to access voice recognition. "
                "Check your microphone."
            )
        )