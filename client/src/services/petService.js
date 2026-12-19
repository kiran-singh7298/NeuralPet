import api from "./api";

// Get all pet species
export const getSpecies = async () => {
  const response = await api.get("/pets/species");
  return response.data;
};

// Get breeds by species
export const getBreeds = async (speciesId) => {
  const response = await api.get(
    `/pets/species/${speciesId}/breeds`
  );
  return response.data;
};

// Adopt a new pet
export const adoptPet = async (petData) => {
  const response = await api.post(
    "/pets/adopt",
    petData
  );
  return response.data;
};

// Get logged-in user's pets
export const getMyPets = async () => {
  const response = await api.get("/pets/my");
  return response.data;
};

// Get complete pet details
export const getPetDetails = async (petId) => {
  const response = await api.get(`/pets/${petId}`);
  return response.data;
};