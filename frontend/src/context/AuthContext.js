import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

import api from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check whether the user already has a valid session
  const checkAuth = useCallback(async () => {
    try {
      const response = await api.get("/auth/me");

      setUser(response.data);
      return response.data;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Normal user login
  const login = async (username, password, rememberMe = false) => {
    const cleanUsername = username.trim();

    if (!cleanUsername || !password) {
      throw new Error("Username and password are required");
    }

    const response = await api.post("/auth/login", {
      username: cleanUsername,
      password,
      remember_me: rememberMe,
    });

    setUser(response.data);

    return response.data;
  };

  // Normal user registration
  const register = async (username, password) => {
    const cleanUsername = username.trim();

    if (!cleanUsername || !password) {
      throw new Error("Username and password are required");
    }

    const response = await api.post("/auth/register", {
      username: cleanUsername,
      password,
    });

    setUser(response.data);

    return response.data;
  };

  // Logout
  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        login,
        register,
        logout,
        checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}