from sqlalchemy import (
    Column,
    Integer,
    DateTime,
    ForeignKey,
    CheckConstraint,
    func
)

from server.config.database import Base
from server.models.pet import Pet


class PetStats(Base):

    __tablename__ = "pet_stats"

    stat_id = Column(
        Integer,
        primary_key=True
    )

    pet_id = Column(
        Integer,
        ForeignKey("pets.pet_id", ondelete="CASCADE"),
        unique=True,
        nullable=False
    )

    hunger = Column(
        Integer,
        server_default="20"
    )

    happiness = Column(
        Integer,
        server_default="80"
    )

    energy = Column(
        Integer,
        server_default="100"
    )

    cleanliness = Column(
        Integer,
        server_default="100"
    )

    health = Column(
        Integer,
        server_default="100"
    )

    thirst = Column(
        Integer,
        server_default="20"
    )

    bond = Column(
        Integer,
        server_default="10"
    )

    stress = Column(
        Integer,
        server_default="0"
    )

    last_calculated_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )

    __table_args__ = (
        CheckConstraint("hunger BETWEEN 0 AND 100"),
        CheckConstraint("happiness BETWEEN 0 AND 100"),
        CheckConstraint("energy BETWEEN 0 AND 100"),
        CheckConstraint("cleanliness BETWEEN 0 AND 100"),
        CheckConstraint("health BETWEEN 0 AND 100"),
        CheckConstraint("thirst BETWEEN 0 AND 100"),
        CheckConstraint("bond BETWEEN 0 AND 100"),
        CheckConstraint("stress BETWEEN 0 AND 100"),
    )