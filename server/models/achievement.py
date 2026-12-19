from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    DateTime,
    CheckConstraint,
    func
)

from server.config.database import Base


class Achievement(Base):

    __tablename__ = "achievements"

    achievement_id = Column(
        Integer,
        primary_key=True
    )

    achievement_name = Column(
        String(100),
        unique=True,
        nullable=False
    )

    description = Column(Text)

    category = Column(
        String(30),
        nullable=False
    )

    requirement_type = Column(
        String(50),
        nullable=False
    )

    requirement_value = Column(
        Integer,
        nullable=False
    )

    reward_xp = Column(
        Integer,
        server_default="0"
    )

    icon_name = Column(String(100))

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    __table_args__ = (
        CheckConstraint(
            "category IN ("
            "'adoption', 'care', 'training', "
            "'bonding', 'education', 'milestone')"
        ),

        CheckConstraint("requirement_value > 0"),

        CheckConstraint("reward_xp >= 0"),
    )