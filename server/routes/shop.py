from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field

from server.config.database import get_db
from server.middleware.auth import get_current_user
from server.models.user import User

from server.services.shop_service import (
    get_coin_balance,
    get_shop_items,
    purchase_item
)


router = APIRouter(
    prefix="/api/shop",
    tags=["Pet Shop"]
)


class PurchaseRequest(BaseModel):

    shop_item_id: int = Field(gt=0)


# ==========================================
# GET USER COIN BALANCE
# ==========================================

@router.get("/balance")
def balance(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return get_coin_balance(
        db=db,
        user_id=current_user.user_id
    )


# ==========================================
# GET SHOP PRODUCTS
# ==========================================

@router.get("/items")
def items(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return get_shop_items(db)


# ==========================================
# PURCHASE PRODUCT
# ==========================================

@router.post("/purchase")
def purchase(
    request: PurchaseRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return purchase_item(
        db=db,
        user_id=current_user.user_id,
        shop_item_id=request.shop_item_id
    )