from sqlalchemy import (
    Column,
    Integer,
    BigInteger,
    String,
    Text,
    Boolean,
    DateTime,
    ForeignKey,
    func
)

from server.config.database import Base


# ==========================================
# PET HEALTH RECORD
# ==========================================

class PetHealthRecord(Base):
    __tablename__ = "pet_health_records"

    record_id = Column(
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

    care_type = Column(
        String(30),
        nullable=False
    )

    care_name = Column(
        String(100),
        nullable=False
    )

    description = Column(Text)

    health_before = Column(Integer)

    health_after = Column(Integer)

    experience_earned = Column(
        Integer,
        default=0
    )

    performed_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    next_due_at = Column(
        DateTime(timezone=True)
    )

    notes = Column(Text)


# ==========================================
# PET CARE SCHEDULE
# ==========================================

class PetCareSchedule(Base):
    __tablename__ = "pet_care_schedules"

    schedule_id = Column(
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

    care_type = Column(
        String(30),
        nullable=False
    )

    care_name = Column(
        String(100),
        nullable=False
    )

    due_at = Column(
        DateTime(timezone=True),
        nullable=False
    )

    completed_at = Column(
        DateTime(timezone=True)
    )

    status = Column(
        String(20),
        default="pending"
    )

    reminder_enabled = Column(
        Boolean,
        default=True
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )