from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Boolean,
    CheckConstraint
)

from server.config.database import Base


class ShopItem(Base):

    __tablename__ = "shop_items"

    shop_item_id = Column(
        Integer,
        primary_key=True
    )

    item_name = Column(
        String(100),
        unique=True,
        nullable=False
    )

    item_type = Column(
        String(30),
        nullable=False
    )

    quantity = Column(
        Integer,
        nullable=False
    )

    coin_price = Column(
        Integer,
        nullable=False
    )

    description = Column(
        Text,
        nullable=True
    )

    is_available = Column(
        Boolean,
        nullable=False,
        server_default="true"
    )

    __table_args__ = (
        CheckConstraint(
            "item_type IN ('food', 'treat', 'toy', "
            "'grooming', 'accessory', 'medicine')"
        ),
        CheckConstraint("quantity > 0"),
        CheckConstraint("coin_price > 0"),
    )