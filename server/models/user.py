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


class User(Base):

    __tablename__ = "users"

    user_id = Column(
        Integer,
        primary_key=True
    )

    full_name = Column(
        String(100),
        nullable=False
    )

    username = Column(
        String(50),
        unique=True,
        nullable=False
    )

    email = Column(
        String(150),
        unique=True,
        nullable=False
    )

    password_hash = Column(
        Text,
        nullable=False
    )

    avatar_url = Column(
        Text,
        nullable=True
    )

    account_status = Column(
        String(20),
        nullable=False,
        server_default="active"
    )

    coin_balance = Column(
        Integer,
        nullable=False,
        server_default="100"
    )

    created_at = Column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
        onupdate=func.now()
    )

    __table_args__ = (
        CheckConstraint(
            "account_status IN ('active', 'inactive')"
        ),
        CheckConstraint(
            "coin_balance >= 0"
        ),
    )