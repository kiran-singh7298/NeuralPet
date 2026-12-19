from sqlalchemy import (
    Column,
    BigInteger,
    Integer,
    String,
    DateTime,
    ForeignKey,
    func,
    text
)

from sqlalchemy.dialects.postgresql import JSONB

from server.config.database import Base


class CareActivity(Base):

    __tablename__ = "care_activities"

    activity_id = Column(
        BigInteger,
        primary_key=True,
        autoincrement=True
    )

    pet_id = Column(
        Integer,
        ForeignKey(
            "pets.pet_id",
            ondelete="CASCADE"
        ),
        nullable=False
    )

    activity_type = Column(
        String(30),
        nullable=False
    )

    duration_seconds = Column(
        Integer,
        default=0
    )

    stats_before = Column(
        JSONB,
        default=dict,
        server_default=text("'{}'::jsonb")
    )

    stats_after = Column(
        JSONB,
        default=dict,
        server_default=text("'{}'::jsonb")
    )

    experience_earned = Column(
        Integer,
        default=0
    )

    activity_details = Column(
        JSONB,
        default=dict,
        server_default=text("'{}'::jsonb")
    )

    performed_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )