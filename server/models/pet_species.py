from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Boolean,
    DateTime,
    CheckConstraint,
    func
)

from server.config.database import Base


class PetSpecies(Base):

    __tablename__ = "pet_species"

    species_id = Column(
        Integer,
        primary_key=True
    )

    species_name = Column(
        String(50),
        unique=True,
        nullable=False
    )

    description = Column(
        Text,
        nullable=True
    )

    care_difficulty = Column(
        String(20),
        server_default="beginner"
    )

    image_url = Column(
        Text,
        nullable=True
    )

    is_available = Column(
        Boolean,
        server_default="false"
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    __table_args__ = (
        CheckConstraint(
            "care_difficulty IN "
            "('beginner', 'intermediate', 'advanced')"
        ),
    )