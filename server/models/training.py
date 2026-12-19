from sqlalchemy import (
    Column,
    Integer,
    BigInteger,
    String,
    Text,
    Boolean,
    Float,
    Numeric,
    DateTime,
    ForeignKey,
    UniqueConstraint,
    func
)

from server.config.database import Base


# ==========================================
# PET COMMANDS
# ==========================================

class PetCommand(Base):

    __tablename__ = "pet_commands"

    command_id = Column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    species_id = Column(
        Integer,
        ForeignKey("pet_species.species_id"),
        nullable=False
    )

    command_name = Column(String(100), nullable=False)

    description = Column(Text)

    difficulty_level = Column(Integer, default=1)

    animation_name = Column(String(100))

    reward_points = Column(Integer, default=0)

    is_available = Column(Boolean, default=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )


# ==========================================
# TRAINING SESSIONS
# ==========================================

class TrainingSession(Base):

    __tablename__ = "training_sessions"

    session_id = Column(
        BigInteger,
        primary_key=True,
        autoincrement=True
    )

    pet_id = Column(
        Integer,
        ForeignKey("pets.pet_id", ondelete="CASCADE"),
        nullable=False
    )

    command_id = Column(
        Integer,
        ForeignKey("pet_commands.command_id"),
        nullable=False
    )

    total_attempts = Column(Integer, default=0)

    successful_attempts = Column(Integer, default=0)

    failed_attempts = Column(Integer, default=0)

    total_reward = Column(Numeric(12, 4), default=0)

    session_status = Column(
        String(20),
        default="in_progress"
    )

    started_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    ended_at = Column(DateTime(timezone=True))


# ==========================================
# LEARNED BEHAVIORS — PERSISTENT Q-TABLE
# ==========================================

class LearnedBehavior(Base):

    __tablename__ = "learned_behaviors"

    __table_args__ = (
        UniqueConstraint(
            "pet_id",
            "command_id",
            "state_key",
            "action_name"
        ),
    )

    behavior_id = Column(
        BigInteger,
        primary_key=True,
        autoincrement=True
    )

    pet_id = Column(
        Integer,
        ForeignKey("pets.pet_id", ondelete="CASCADE"),
        nullable=False
    )

    command_id = Column(
        Integer,
        ForeignKey("pet_commands.command_id"),
        nullable=False
    )

    state_key = Column(String(150), nullable=False)

    action_name = Column(String(100), nullable=False)

    q_value = Column(Float, default=0.0)

    times_selected = Column(Integer, default=0)

    cumulative_reward = Column(Float, default=0.0)

    last_trained_at = Column(
        DateTime(timezone=True)
    )


# ==========================================
# INDIVIDUAL TRAINING ATTEMPTS
# ==========================================

class TrainingAttempt(Base):

    __tablename__ = "training_attempts"

    attempt_id = Column(
        BigInteger,
        primary_key=True,
        autoincrement=True
    )

    session_id = Column(
        BigInteger,
        ForeignKey(
            "training_sessions.session_id",
            ondelete="CASCADE"
        ),
        nullable=False
    )

    state_before = Column(String(150), nullable=False)

    selected_action = Column(String(100), nullable=False)

    reward = Column(Float, default=0.0)

    state_after = Column(String(150))

    q_value_before = Column(Float, default=0.0)

    q_value_after = Column(Float, default=0.0)

    is_successful = Column(Boolean, default=False)

    is_terminal = Column(Boolean, default=True)

    feedback_type = Column(
        String(20),
        default="none"
    )

    attempted_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )