from sqlalchemy import (
    Column,
    BigInteger,
    Integer,
    DateTime,
    ForeignKey,
    UniqueConstraint,
    func
)

from server.config.database import Base
from server.models.pet import Pet
from server.models.achievement import Achievement


class PetAchievement(Base):

    __tablename__ = "pet_achievements"

    pet_achievement_id = Column(
        BigInteger,
        primary_key=True
    )

    pet_id = Column(
        Integer,
        ForeignKey(
            "pets.pet_id",
            ondelete="CASCADE"
        ),
        nullable=False
    )

    achievement_id = Column(
        Integer,
        ForeignKey("achievements.achievement_id"),
        nullable=False
    )

    unlocked_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    __table_args__ = (
        UniqueConstraint(
            "pet_id",
            "achievement_id"
        ),
    )