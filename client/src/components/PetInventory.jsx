import { useState } from "react";
import {
  Package,
  Utensils,
  Cookie,
  Bone,
  Sparkles,
  ShoppingBag,
  Pill,
} from "lucide-react";

const CATEGORIES = [
  { key: "all", label: "All Items", icon: Package },
  { key: "food", label: "Food", icon: Utensils },
  { key: "treat", label: "Treats", icon: Cookie },
  { key: "toy", label: "Toys", icon: Bone },
  { key: "grooming", label: "Grooming", icon: Sparkles },
  { key: "accessory", label: "Accessories", icon: ShoppingBag },
  { key: "medicine", label: "Medicine", icon: Pill },
];

const ITEM_ICONS = {
  "Puppy Food": "🥣",
  "Training Treats": "🦴",
  "Tennis Ball": "🎾",
  "Chew Toy": "🧸",
  "Hair Brush": "🪮",
  "Pet Shampoo": "🧴",
  "Pet Toothbrush": "🪥",
  "Walking Leash": "🐕",
  "Pet Bed": "🛏️",
  "Water Bowl": "💧",
  "Nail Clipper": "✂️",
  "Cleaning Wipes": "🧻",
};

function PetInventory({
  inventory,
  petName,
  loading = false,
  error = "",
}) {
  const [category, setCategory] = useState("all");
  const [expanded, setExpanded] = useState(false);

  const items = inventory?.items ?? [];

  const filteredItems =
    category === "all"
      ? items
      : items.filter(
          (item) => item.item_type === category
        );

  return (
    <section className="inventory-panel">
      <div className="inventory-header">
        <div>
          <h2>
            <Package size={24} />
            {petName}'s Inventory
          </h2>

          <p>
            Manage your companion's care supplies.
          </p>
        </div>

        <button
          className="inventory-toggle"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
        >
          {expanded ? "Hide Inventory" : "View Inventory"}
        </button>
      </div>

      {error && (
        <div className="auth-error">{error}</div>
      )}

      {loading && <p>Loading inventory...</p>}

      <div className="inventory-summary">
        <span>
          Item Types: <strong>{items.length}</strong>
        </span>

        <span>
          Total Quantity:{" "}
          <strong>
            {items.reduce(
              (total, item) => total + item.quantity,
              0
            )}
          </strong>
        </span>

        <span>
          Out of Stock:{" "}
          <strong>
            {
              items.filter(
                (item) => item.quantity === 0
              ).length
            }
          </strong>
        </span>
      </div>

      {expanded && (
        <>
          <div className="inventory-categories">
            {CATEGORIES.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.key}
                  className={
                    category === item.key
                      ? "inventory-category active"
                      : "inventory-category"
                  }
                  onClick={() => setCategory(item.key)}
                >
                  <Icon size={16} />
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="inventory-grid">
            {filteredItems.map((item) => (
              <div
                key={item.inventory_id}
                className={
                  item.quantity === 0
                    ? "inventory-item out-of-stock"
                    : "inventory-item"
                }
              >
                <div className="inventory-item-icon">
                  {ITEM_ICONS[item.item_name] || "📦"}
                </div>

                <h4>{item.item_name}</h4>

                <p className="inventory-item-type">
                  {item.item_type}
                </p>

                <span
                  className={
                    item.quantity === 0
                      ? "inventory-quantity empty"
                      : "inventory-quantity"
                  }
                >
                  {item.quantity === 0
                    ? "Out of Stock"
                    : `Quantity: ${item.quantity}`}
                </span>
              </div>
            ))}
          </div>

          {!loading && filteredItems.length === 0 && (
            <p className="inventory-empty">
              No items available in this category.
            </p>
          )}
        </>
      )}
    </section>
  );
}

export default PetInventory;