from datetime import datetime, timezone

from fastapi import HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.dialects.postgresql import insert

from server.models.user import User
from server.models.shop import ShopItem
from server.models.inventory import Inventory


# ==========================================
# GET COIN BALANCE
# ==========================================

def get_coin_balance(db: Session, user_id: int):

    balance = db.query(User.coin_balance).filter(
        User.user_id == user_id
    ).scalar()

    if balance is None:

        raise HTTPException(
            status_code=404,
            detail="User not found."
        )

    return {
        "success": True,
        "coin_balance": balance
    }


# ==========================================
# GET AVAILABLE SHOP ITEMS
# ==========================================

def get_shop_items(db: Session):

    items = db.query(ShopItem).filter(
        ShopItem.is_available.is_(True)
    ).order_by(
        ShopItem.shop_item_id.asc()
    ).all()

    return {
        "success": True,
        "items": [
            {
                "shop_item_id": item.shop_item_id,
                "item_name": item.item_name,
                "item_type": item.item_type,
                "quantity": item.quantity,
                "coin_price": item.coin_price,
                "description": item.description
            }
            for item in items
        ]
    }


# ==========================================
# PURCHASE SHOP ITEM
# ==========================================

def purchase_item(
    db: Session,
    user_id: int,
    shop_item_id: int
):

    try:

        # Validate shop product

        item = db.query(ShopItem).filter(
            ShopItem.shop_item_id == shop_item_id,
            ShopItem.is_available.is_(True)
        ).first()

        if not item:

            raise HTTPException(
                status_code=404,
                detail="Shop item not available."
            )

        now = datetime.now(timezone.utc)

        # Add purchased supplies to inventory.
        # Existing inventory rows retain their metadata.

        statement = insert(Inventory).values(
            user_id=user_id,
            item_name=item.item_name,
            item_type=item.item_type,
            quantity=item.quantity,
            item_effects={},
            acquired_at=now,
            updated_at=now
        )

        statement = statement.on_conflict_do_update(
            index_elements=["user_id", "item_name"],
            set_={
                "quantity": (
                    Inventory.quantity
                    + statement.excluded.quantity
                ),
                "updated_at": now
            }
        ).returning(Inventory.quantity)

        inventory_quantity = db.execute(
            statement
        ).scalar_one()

        # Deduct coins only if balance is sufficient

        updated = db.query(User).filter(
            User.user_id == user_id,
            User.coin_balance >= item.coin_price
        ).update(
            {
                User.coin_balance:
                    User.coin_balance - item.coin_price,
                User.updated_at: now
            },
            synchronize_session=False
        )

        if updated != 1:

            raise HTTPException(
                status_code=400,
                detail="Not enough coins."
            )

        # Retrieve updated coin balance

        balance = db.query(User.coin_balance).filter(
            User.user_id == user_id
        ).scalar()

        result = {
            "success": True,
            "message": (
                f"{item.item_name} purchased successfully!"
            ),
            "item_name": item.item_name,
            "quantity_purchased": item.quantity,
            "coins_spent": item.coin_price,
            "coin_balance": balance,
            "inventory_quantity": inventory_quantity
        }

        # Save inventory and coin changes together

        db.commit()

        return result

    except Exception:

        db.rollback()
        raise