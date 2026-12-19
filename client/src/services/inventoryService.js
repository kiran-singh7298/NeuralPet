import api from "./api";

// Get the user's inventory
export const getInventory = async (
  itemType = null,
  availableOnly = false
) => {
  const params = {
    available_only: availableOnly,
  };

  if (itemType) {
    params.item_type = itemType;
  }

  const response = await api.get(
    "/inventory/my",
    { params }
  );

  return response.data;
};

// Get inventory summary
export const getInventorySummary = async () => {
  const response = await api.get(
    "/inventory/summary"
  );

  return response.data;
};