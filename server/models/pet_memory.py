from sqlalchemy import (
    Column,
    BigInteger,
    Integer,
    String,
    Text,
    DateTime,
    ForeignKey,
    CheckConstraint,
    func
)

from sqlalchemy.dialects.postgresql import JSONB

from server.config.database import Base
from server.models.pet import Pet


class PetMemory(Base):

    __tablename__ = "pet_memories"

    memory_id = Column(
        BigInteger,
        primary_key=True
    )

    pet_id = Column(
        Integer,
        ForeignKey("pets.pet_id", ondelete="CASCADE"),
        nullable=False
    )

    memory_type = Column(
        String(30),
        nullable=False
    )

    memory_title = Column(
        String(150),
        nullable=False
    )

    memory_description = Column(Text)

    emotional_value = Column(
        Integer,
        server_default="0"
    )

    importance = Column(
        Integer,
        server_default="50"
    )

    memory_data = Column(
        JSONB,
        server_default="{}"
    )

    recall_count = Column(
        Integer,
        server_default="0"
    )

    last_recalled_at = Column(
        DateTime(timezone=True)
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    __table_args__ = (
        CheckConstraint(
            "memory_type IN ("
            "'interaction', 'training', "
            "'achievement', 'experience', "
            "'milestone', 'preference')"
        ),
        CheckConstraint(
            "emotional_value BETWEEN -100 AND 100"
        ),
        CheckConstraint(
            "importance BETWEEN 0 AND 100"
        ),
        CheckConstraint(
            "recall_count >= 0"
        ),
    )