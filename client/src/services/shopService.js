import api from "./api";

// Get user's coin balance
export const getCoinBalance = async () => {
  const response = await api.get("/shop/balance");

  return response.data;
};

// Get available shop products
export const getShopItems = async () => {
  const response = await api.get("/shop/items");

  return response.data;
};

// Purchase a shop product
export const purchaseShopItem = async (shopItemId) => {
  const response = await api.post("/shop/purchase", {
    shop_item_id: Number(shopItemId),
  });

  return response.data;
};