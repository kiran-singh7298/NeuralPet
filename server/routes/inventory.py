from typing import Optional, Literal

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from server.config.database import get_db
from server.middleware.auth import get_current_user
from server.models.user import User
from server.models.inventory import Inventory

from server.schemas.inventory import (
    InventoryResponse,
    InventorySummaryResponse
)


router = APIRouter(
    prefix="/api/inventory",
    tags=["Inventory"]
)


ItemType = Literal[
    "food",
    "treat",
    "toy",
    "grooming",
    "accessory",
    "medicine"
]


# ==========================================
# GET USER INVENTORY
# ==========================================

@router.get(
    "/my",
    response_model=InventoryResponse
)
def get_my_inventory(
    item_type: Optional[ItemType] = None,
    available_only: bool = False,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    query = db.query(Inventory).filter(
        Inventory.user_id == current_user.user_id
    )

    if item_type:
        query = query.filter(
            Inventory.item_type == item_type
        )

    if available_only:
        query = query.filter(
            Inventory.quantity > 0
        )

    items = query.order_by(
        Inventory.item_type.asc(),
        Inventory.item_name.asc()
    ).all()

    return {
        "success": True,
        "total_items": len(items),
        "total_quantity": sum(
            item.quantity for item in items
        ),
        "items": items
    }


# ==========================================
# GET INVENTORY SUMMARY
# ==========================================

@router.get(
    "/summary",
    response_model=InventorySummaryResponse
)
def get_inventory_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    items = db.query(Inventory).filter(
        Inventory.user_id == current_user.user_id
    ).all()

    summary = {
        "success": True,
        "total_items": len(items),
        "total_quantity": 0,
        "food": 0,
        "treat": 0,
        "toy": 0,
        "grooming": 0,
        "accessory": 0,
        "medicine": 0,
        "out_of_stock": 0
    }

    for item in items:

        summary["total_quantity"] += item.quantity

        if item.item_type in [
            "food",
            "treat",
            "toy",
            "grooming",
            "accessory",
            "medicine"
        ]:
            summary[item.item_type] += item.quantity

        if item.quantity == 0:
            summary["out_of_stock"] += 1

    return summary