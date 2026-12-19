import api from "./api";

// Register a new user
export async function registerUser(userData) {
  const response = await api.post(
    "/auth/register",
    userData
  );

  return response.data;
}

// Login existing user
export async function loginUser(email, password) {
  const response = await api.post("/auth/login", {
    email,
    password,
  });

  const token = response.data.access_token;

  if (!token) {
    throw new Error("Authentication token not received.");
  }

  localStorage.setItem("neuralpet_token", token);

  try {
    const user = await getCurrentUser();

    localStorage.setItem(
      "neuralpet_user",
      JSON.stringify(user)
    );

    return user;
  } catch (error) {
    logoutUser();
    throw error;
  }
}

// Get authenticated user profile
export async function getCurrentUser() {
  const response = await api.get("/users/me");

  return response.data;
}

// Get stored authentication token
export function getToken() {
  return localStorage.getItem("neuralpet_token");
}

// Get stored user details
export function getStoredUser() {
  try {
    const user = localStorage.getItem("neuralpet_user");

    return user ? JSON.parse(user) : null;
  } catch {
    return null;
  }
}

// Check whether a token exists
export function isAuthenticated() {
  return Boolean(getToken());
}

// Logout user
export function logoutUser() {
  localStorage.removeItem("neuralpet_token");
  localStorage.removeItem("neuralpet_user");
}