from sqlalchemy import (
    Column,
    BigInteger,
    Integer,
    String,
    Text,
    DateTime,
    ForeignKey,
    CheckConstraint,
    UniqueConstraint,
    func
)

from sqlalchemy.dialects.postgresql import JSONB

from server.config.database import Base
from server.models.user import User


class Inventory(Base):

    __tablename__ = "inventory"

    inventory_id = Column(
        BigInteger,
        primary_key=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users.user_id", ondelete="CASCADE"),
        nullable=False
    )

    item_name = Column(
        String(100),
        nullable=False
    )

    item_type = Column(
        String(30),
        nullable=False
    )

    quantity = Column(
        Integer,
        server_default="1"
    )

    item_effects = Column(
        JSONB,
        server_default="{}"
    )

    image_url = Column(Text)

    acquired_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )

    __table_args__ = (
        UniqueConstraint("user_id", "item_name"),

        CheckConstraint(
            "item_type IN ("
            "'food', 'treat', 'toy', "
            "'grooming', 'accessory', 'medicine')"
        ),

        CheckConstraint("quantity >= 0"),
    )