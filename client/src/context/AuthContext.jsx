import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  loginUser,
  registerUser,
  logoutUser,
  getCurrentUser,
  getToken,
} from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore login session
  useEffect(() => {
    let active = true;

    async function initializeAuth() {
      try {
        if (getToken()) {
          const currentUser = await getCurrentUser();

          if (active) {
            setUser(currentUser);
          }
        }
      } catch {
        logoutUser();

        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    function handleUnauthorized() {
      setUser(null);
    }

    window.addEventListener(
      "neuralpet:unauthorized",
      handleUnauthorized
    );

    initializeAuth();

    return () => {
      active = false;

      window.removeEventListener(
        "neuralpet:unauthorized",
        handleUnauthorized
      );
    };
  }, []);

  // Login
  async function login(email, password) {
    const currentUser = await loginUser(
      email,
      password
    );

    setUser(currentUser);

    return currentUser;
  }

  // Register
  async function register(userData) {
    return await registerUser(userData);
  }

  // Logout
  function logout() {
    logoutUser();
    setUser(null);
  }

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    register,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used within AuthProvider"
    );
  }

  return context;
}

export default AuthContext;