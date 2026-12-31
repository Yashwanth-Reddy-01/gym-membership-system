import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { apiRequest, getStoredToken, setStoredToken, decodeJwtPayload } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(getStoredToken());
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    setStoredToken(null);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    async function restoreSession() {
      const existing = getStoredToken();
      if (!existing) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await apiRequest("/auth/me");
        setUser(data.user);
        setToken(existing);
      } catch {
        logout();
      } finally {
        setLoading(false);
      }
    }
    restoreSession();
  }, [logout]);

  const login = async (email, password) => {
    const res = await apiRequest("/auth/login", {
      method: "POST",
      body: { email, password },
    });
    setStoredToken(res.data.token);
    setToken(res.data.token);
    setUser(res.data.user);
    return res;
  };

  const register = async (name, email, password) => {
    return apiRequest("/auth/register", {
      method: "POST",
      body: { name, email, password },
    });
  };

  const jwtClaims = decodeJwtPayload(token);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        jwtClaims,
        loading,
        isAdmin: user?.role === "admin",
        isTrainer: user?.role === "trainer",
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
