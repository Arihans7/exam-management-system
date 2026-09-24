/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

const readStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    localStorage.removeItem("user");
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() =>
    localStorage.getItem("token") ? readStoredUser() : null
  );
  const [checking, setChecking] = useState(() => Boolean(localStorage.getItem("token")));

  const saveSession = useCallback(({ token, user: nextUser }) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(nextUser));
    setUser(nextUser);
    return nextUser;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  }, []);

  // Confirm a stored session is still valid when the app opens.
  useEffect(() => {
    if (!localStorage.getItem("token")) return;
    let active = true;
    api
      .get("/auth/me")
      .then(({ data }) => {
        if (!active) return;
        localStorage.setItem("user", JSON.stringify(data.user));
        setUser(data.user);
      })
      .catch((error) => {
        if (active && error.response?.status === 401) logout();
      })
      .finally(() => active && setChecking(false));
    return () => {
      active = false;
    };
  }, [logout]);

  useEffect(() => {
    const onExpired = () => setUser(null);
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, []);

  const login = useCallback(
    async (credentials) => {
      const { data } = await api.post("/auth/login", credentials);
      return saveSession(data);
    },
    [saveSession]
  );

  const register = useCallback(
    async (details) => {
      const { data } = await api.post("/auth/register", details);
      return saveSession(data);
    },
    [saveSession]
  );

  const value = useMemo(
    () => ({ user, checking, login, register, logout }),
    [user, checking, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

export const homeFor = (user) => (user?.role === "admin" ? "/admin" : "/student");
