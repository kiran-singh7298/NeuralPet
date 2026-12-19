from sqlalchemy import (
    Column,
    Integer,
    String,
    Boolean,
    DateTime,
    ForeignKey,
    CheckConstraint,
    func
)

from server.config.database import Base
from server.models.user import User
from server.models.pet_breed import PetBreed


class Pet(Base):

    __tablename__ = "pets"

    pet_id = Column(
        Integer,
        primary_key=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users.user_id", ondelete="CASCADE"),
        nullable=False
    )

    breed_id = Column(
        Integer,
        ForeignKey("pet_breeds.breed_id"),
        nullable=False
    )

    pet_name = Column(
        String(50),
        nullable=False
    )

    gender = Column(
        String(10),
        nullable=False
    )

    color = Column(
        String(50)
    )

    age_days = Column(
        Integer,
        server_default="0"
    )

    life_stage = Column(
        String(20),
        server_default="baby"
    )

    experience_points = Column(
        Integer,
        server_default="0"
    )

    pet_level = Column(
        Integer,
        server_default="1"
    )

    is_active = Column(
        Boolean,
        server_default="true"
    )

    vacation_mode = Column(
        Boolean,
        server_default="false"
    )

    adopted_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    last_interaction_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )

    __table_args__ = (
        CheckConstraint(
            "gender IN ('male', 'female')"
        ),

        CheckConstraint(
            "age_days >= 0"
        ),

        CheckConstraint(
            "life_stage IN "
            "('baby', 'young', 'adult', 'senior')"
        ),

        CheckConstraint(
            "experience_points >= 0"
        ),

        CheckConstraint(
            "pet_level >= 1"
        ),
    )