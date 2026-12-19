from sqlalchemy.orm import Session
from sqlalchemy.dialects.postgresql import insert

from server.models.inventory import Inventory


STARTER_ITEMS = [

    {
        "item_name": "Puppy Food",
        "item_type": "food",
        "quantity": 20,
        "item_effects": {
            "hunger": -25,
            "happiness": 5
        }
    },

    {
        "item_name": "Training Treats",
        "item_type": "treat",
        "quantity": 15,
        "item_effects": {
            "happiness": 5,
            "bond": 2
        }
    },

    {
        "item_name": "Tennis Ball",
        "item_type": "toy",
        "quantity": 1,
        "item_effects": {
            "happiness": 15,
            "energy": -10
        }
    },

    {
        "item_name": "Chew Toy",
        "item_type": "toy",
        "quantity": 1,
        "item_effects": {
            "happiness": 10,
            "stress": -5
        }
    },

    {
        "item_name": "Hair Brush",
        "item_type": "grooming",
        "quantity": 1,
        "item_effects": {
            "cleanliness": 10,
            "bond": 3
        }
    },

    {
        "item_name": "Pet Shampoo",
        "item_type": "grooming",
        "quantity": 5,
        "item_effects": {
            "cleanliness": 35
        }
    },

    {
        "item_name": "Pet Toothbrush",
        "item_type": "grooming",
        "quantity": 1,
        "item_effects": {}
    },

    {
        "item_name": "Walking Leash",
        "item_type": "accessory",
        "quantity": 1,
        "item_effects": {}
    },

    {
        "item_name": "Pet Bed",
        "item_type": "accessory",
        "quantity": 1,
        "item_effects": {}
    },

    {
        "item_name": "Water Bowl",
        "item_type": "accessory",
        "quantity": 1,
        "item_effects": {}
    },

    {
        "item_name": "Nail Clipper",
        "item_type": "grooming",
        "quantity": 1,
        "item_effects": {}
    },

    {
        "item_name": "Cleaning Wipes",
        "item_type": "grooming",
        "quantity": 10,
        "item_effects": {
            "cleanliness": 5
        }
    }
]


# Distribute starter supplies
def grant_starter_inventory(
    db: Session,
    user_id: int
):

    items = [
        {
            "user_id": user_id,
            **item
        }
        for item in STARTER_ITEMS
    ]

    statement = insert(Inventory).values(items)

    statement = statement.on_conflict_do_nothing(
        index_elements=["user_id", "item_name"]
    )

    db.execute(statement)


# Retrieve owner's inventory
def get_user_inventory(
    db: Session,
    user_id: int
):

    return db.query(Inventory).filter(
        Inventory.user_id == user_id
    ).order_by(
        Inventory.item_type,
        Inventory.item_name
    ).all()