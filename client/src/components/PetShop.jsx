import { useEffect, useState, useRef } from "react";

import {
  ShoppingBag,
  Coins,
  X,
  LoaderCircle,
  CheckCircle,
  AlertCircle
} from "lucide-react";

import {
  getShopItems,
  purchaseShopItem
} from "../services/shopService";


const ITEM_ICONS = {
  "Puppy Food": "🥣",
  "Training Treats": "🦴",
  "Pet Shampoo": "🧴",
  "Cleaning Wipes": "🧻"
};


function PetShop({
  coinBalance,
  onClose,
  onPurchaseCompleted
}) {

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const purchaseLock = useRef(false);


  // Load available shop products

  useEffect(() => {

    let active = true;

    const loadItems = async () => {

      try {

        const response = await getShopItems();

        if (active) {
          setItems(response.items || []);
        }

      } catch (err) {

        if (active) {
          setError("Unable to load shop products.");
        }

      } finally {

        if (active) {
          setLoading(false);
        }

      }

    };

    loadItems();

    return () => {
      active = false;
    };

  }, []);


  // Purchase a product

  const handlePurchase = async (item) => {

    if (purchaseLock.current) return;

    if (
      coinBalance == null ||
      coinBalance < item.coin_price
    ) {
      setError("You do not have enough coins.");
      return;
    }

    purchaseLock.current = true;

    setBuying(item.shop_item_id);
    setError("");
    setMessage("");

    try {

      const response = await purchaseShopItem(
        item.shop_item_id
      );

      if (!response.success) {
        setError("Purchase could not be completed.");
        return;
      }

      setMessage(
        `${response.quantity_purchased} units of ` +
        `${response.item_name} added to your inventory!`
      );

      try {

        await onPurchaseCompleted?.(response);

      } catch {

        setError(
          "Purchase saved, but the dashboard could not " +
          "refresh. Please refresh your pet data."
        );

      }

    } catch (err) {

      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Purchase status could not be confirmed. " +
            "Refresh your balance and inventory before retrying."
      );

      try {
        await onPurchaseCompleted?.();
      } catch {
        // Keep the original purchase error visible.
      }

    } finally {

      purchaseLock.current = false;
      setBuying(null);

    }

  };


  return (

    <div className="pet-shop-overlay">

      <section
        className="pet-shop-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pet-shop-title"
      >

        {/* Shop header */}

        <div className="pet-shop-header">

          <div className="pet-shop-heading">

            <ShoppingBag size={28} />

            <div>

              <h2 id="pet-shop-title">
                NeuralPet Shop
              </h2>

              <p>
                Everything your little companion needs.
              </p>

            </div>

          </div>

          <button
            type="button"
            className="pet-shop-close"
            onClick={onClose}
            disabled={buying !== null}
            aria-label="Close shop"
          >
            <X size={24} />
          </button>

        </div>


        {/* Coin balance */}

        <div className="pet-shop-balance">

          <Coins size={25} />

          <span>Available Balance</span>

          <strong>
            {coinBalance ?? "—"} Coins
          </strong>

        </div>


        {/* Loading state */}

        {loading && (

          <div className="pet-shop-loading">

            <LoaderCircle size={28} />

            <p>Loading shop products...</p>

          </div>

        )}


        {/* Product cards */}

        {!loading && (

          <div className="pet-shop-grid">

            {items.map((item) => {

              const affordable =
                coinBalance != null &&
                coinBalance >= item.coin_price;

              const isBuying =
                buying === item.shop_item_id;

              return (

                <article
                  key={item.shop_item_id}
                  className="pet-shop-card"
                >

                  <div className="pet-shop-item-icon">

                    {ITEM_ICONS[item.item_name] || "📦"}

                  </div>

                  <h3>{item.item_name}</h3>

                  <p className="pet-shop-description">
                    {item.description}
                  </p>

                  <span className="pet-shop-quantity">
                    {item.quantity} units per pack
                  </span>

                  <button
                    type="button"
                    className="pet-shop-buy"
                    disabled={
                      buying !== null || !affordable
                    }
                    onClick={() => handlePurchase(item)}
                  >

                    {isBuying ? (

                      <>
                        <LoaderCircle size={18} />
                        Purchasing...
                      </>

                    ) : (

                      <>
                        <Coins size={18} />

                        {affordable
                          ? `Buy for ${item.coin_price}`
                          : coinBalance == null
                            ? "Balance unavailable"
                            : `Need ${item.coin_price} coins`
                        }
                      </>

                    )}

                  </button>

                </article>

              );

            })}

          </div>

        )}


        {!loading && items.length === 0 && !error && (
          <p>No products are currently available.</p>
        )}


        {/* Success message */}

        {message && (

          <div
            className="pet-shop-success"
            role="status"
          >

            <CheckCircle size={20} />

            <span>{message}</span>

          </div>

        )}


        {/* Error message */}

        {error && (

          <div
            className="pet-shop-error"
            role="alert"
          >

            <AlertCircle size={20} />

            <span>{error}</span>

          </div>

        )}


        {/* Shop information */}

        <div className="pet-shop-footer">

          <Coins size={18} />

          <p>
            Earn more coins by caring for and
            training your pet.
          </p>

        </div>

      </section>

    </div>

  );

}

export default PetShop;