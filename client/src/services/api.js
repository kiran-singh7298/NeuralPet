import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://127.0.0.1:8000/api",

  headers: {
    "Content-Type": "application/json",
  },

  timeout: 15000,
});

// Automatically attach authentication token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("neuralpet_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },

  (error) => Promise.reject(error)
);

// Handle API response errors
api.interceptors.response.use(
  (response) => response,

  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("neuralpet_token");
      localStorage.removeItem("neuralpet_user");

      window.dispatchEvent(
        new Event("neuralpet:unauthorized")
      );
    }

    return Promise.reject(error);
  }
);

export default api;