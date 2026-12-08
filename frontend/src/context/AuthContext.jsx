import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { apiRequest } from "../api.js";

const AuthContext = createContext(null);
const STORAGE_KEY = "medislot-session";

function readSession() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);

  const login = useCallback(async (credentials) => {
    const result = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials)
    });
    const nextSession = { user: result.user, token: result.token, role: result.user.role };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
    return nextSession;
  }, []);

  const register = useCallback(async (details) => {
    return apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify(details)
    });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setSession({});
  }, []);

  const value = useMemo(() => ({
    user: session.user || null,
    token: session.token || null,
    role: session.role || null,
    login,
    register,
    logout
  }), [session, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}
