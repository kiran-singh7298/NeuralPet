from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, Field, ConfigDict


# ==========================================
# AVAILABLE PET COMMANDS
# ==========================================

class CommandResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    command_id: int
    species_id: int
    command_name: str

    description: Optional[str] = None

    difficulty_level: int

    animation_name: Optional[str] = None

    reward_points: int
    is_available: bool


# ==========================================
# START TRAINING SESSION
# ==========================================

class StartTrainingRequest(BaseModel):

    command_id: int = Field(gt=0)


class TrainingSessionResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    session_id: int
    pet_id: int
    command_id: int

    total_attempts: int
    successful_attempts: int
    failed_attempts: int

    total_reward: float

    session_status: str

    started_at: datetime
    ended_at: Optional[datetime] = None


# ==========================================
# AI ACTION SELECTION
# ==========================================

class TrainingActionResponse(BaseModel):

    success: bool

    session_id: int
    attempt_id: int

    command_name: str
    selected_action: str

    strategy: str
    epsilon: float

    is_correct: bool

    message: str


# ==========================================
# OWNER FEEDBACK
# ==========================================

class TrainingFeedbackRequest(BaseModel):

    attempt_id: int = Field(gt=0)

    feedback: Literal[
        "treat",
        "praise",
        "none"
    ]


class TrainingFeedbackResponse(BaseModel):

    success: bool
    message: str

    attempt_id: int

    selected_action: str

    is_successful: bool

    feedback_type: str

    reward: float

    q_value_before: float
    q_value_after: float

    total_attempts: int
    successful_attempts: int
    failed_attempts: int

    mastery_percentage: float

    experience_earned: int
    pet_level: int

    remaining_treats: Optional[int] = None


# ==========================================
# LEARNED BEHAVIOR RESPONSE
# ==========================================

class LearnedBehaviorResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    behavior_id: int

    pet_id: int
    command_id: int

    state_key: str
    action_name: str

    q_value: float

    times_selected: int

    cumulative_reward: float

    last_trained_at: Optional[datetime] = None


# ==========================================
# COMMAND LEARNING PROGRESS
# ==========================================

class CommandProgressResponse(BaseModel):

    command_id: int
    command_name: str

    total_attempts: int
    successful_attempts: int
    failed_attempts: int

    success_rate: float
    mastery_percentage: float

    current_epsilon: float

    is_mastered: bool

    learned_behaviors: list[LearnedBehaviorResponse]


class TrainingProgressResponse(BaseModel):

    success: bool

    pet_id: int

    total_commands: int
    mastered_commands: int

    total_attempts: int

    overall_mastery: float

    commands: list[CommandProgressResponse]