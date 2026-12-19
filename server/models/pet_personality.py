from sqlalchemy import (
    Column,
    Integer,
    Numeric,
    DateTime,
    ForeignKey,
    CheckConstraint,
    func
)

from server.config.database import Base
from server.models.pet import Pet


class PetPersonality(Base):

    __tablename__ = "pet_personalities"

    personality_id = Column(
        Integer,
        primary_key=True
    )

    pet_id = Column(
        Integer,
        ForeignKey("pets.pet_id", ondelete="CASCADE"),
        unique=True,
        nullable=False
    )

    friendliness = Column(
        Numeric(5, 2),
        server_default="50"
    )

    curiosity = Column(
        Numeric(5, 2),
        server_default="50"
    )

    playfulness = Column(
        Numeric(5, 2),
        server_default="50"
    )

    independence = Column(
        Numeric(5, 2),
        server_default="50"
    )

    obedience = Column(
        Numeric(5, 2),
        server_default="10"
    )

    adaptability = Column(
        Numeric(5, 2),
        server_default="50"
    )

    trust = Column(
        Numeric(5, 2),
        server_default="20"
    )

    sociability = Column(
        Numeric(5, 2),
        server_default="50"
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )

    __table_args__ = (
        CheckConstraint("friendliness BETWEEN 0 AND 100"),
        CheckConstraint("curiosity BETWEEN 0 AND 100"),
        CheckConstraint("playfulness BETWEEN 0 AND 100"),
        CheckConstraint("independence BETWEEN 0 AND 100"),
        CheckConstraint("obedience BETWEEN 0 AND 100"),
        CheckConstraint("adaptability BETWEEN 0 AND 100"),
        CheckConstraint("trust BETWEEN 0 AND 100"),
        CheckConstraint("sociability BETWEEN 0 AND 100"),
    )