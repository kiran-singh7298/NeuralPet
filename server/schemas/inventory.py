from datetime import datetime
from typing import Optional, Any

from pydantic import BaseModel, ConfigDict, Field


# ==========================================
# INVENTORY ITEM RESPONSE
# ==========================================

class InventoryItemResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    inventory_id: int
    user_id: int

    item_name: str
    item_type: str

    quantity: int

    item_effects: dict[str, Any] = Field(
        default_factory=dict
    )

    image_url: Optional[str] = None

    acquired_at: datetime
    updated_at: datetime


# ==========================================
# INVENTORY LIST RESPONSE
# ==========================================

class InventoryResponse(BaseModel):

    success: bool

    total_items: int
    total_quantity: int

    items: list[InventoryItemResponse]


# ==========================================
# INVENTORY SUMMARY RESPONSE
# ==========================================

class InventorySummaryResponse(BaseModel):

    success: bool

    total_items: int
    total_quantity: int

    food: int = 0
    treat: int = 0
    toy: int = 0
    grooming: int = 0
    accessory: int = 0
    medicine: int = 0

    out_of_stock: int = 0