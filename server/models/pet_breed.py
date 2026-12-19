from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Boolean,
    DateTime,
    ForeignKey,
    UniqueConstraint,
    CheckConstraint,
    func
)

from server.config.database import Base
from server.models.pet_species import PetSpecies


class PetBreed(Base):

    __tablename__ = "pet_breeds"

    breed_id = Column(
        Integer,
        primary_key=True
    )

    species_id = Column(
        Integer,
        ForeignKey("pet_species.species_id"),
        nullable=False
    )

    breed_name = Column(
        String(100),
        nullable=False
    )

    description = Column(
        Text,
        nullable=True
    )

    size_category = Column(
        String(20)
    )

    base_energy = Column(
        Integer,
        server_default="70"
    )

    base_playfulness = Column(
        Integer,
        server_default="70"
    )

    base_trainability = Column(
        Integer,
        server_default="70"
    )

    image_url = Column(
        Text,
        nullable=True
    )

    model_path = Column(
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
        UniqueConstraint("species_id", "breed_name"),

        CheckConstraint(
            "size_category IN ('small', 'medium', 'large')"
        ),

        CheckConstraint(
            "base_energy BETWEEN 0 AND 100"
        ),

        CheckConstraint(
            "base_playfulness BETWEEN 0 AND 100"
        ),

        CheckConstraint(
            "base_trainability BETWEEN 0 AND 100"
        ),
    )