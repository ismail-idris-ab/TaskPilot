import { type ReactNode, useCallback, useEffect, useMemo, useState } from "react";

import {
  getCurrentSession,
  login as loginRequest,
  logout as logoutRequest,
  register as registerRequest,
  type AuthUser
} from "../lib/auth";
import { AuthContext, type AuthContextValue, type AuthStatus } from "./auth-context";

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUser] = useState<AuthUser | null>(null);

  const refreshSession = useCallback(async () => {
    setStatus("loading");
    try {
      const response = await getCurrentSession();
      setUser(response.data.user);
      setStatus("authenticated");
    } catch {
      setUser(null);
      setStatus("unauthenticated");
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const login = useCallback(async (payload: Parameters<typeof loginRequest>[0]) => {
    setStatus("loading");
    try {
      const response = await loginRequest(payload);
      setUser(response.data.user);
      setStatus("authenticated");
    } catch (error) {
      setUser(null);
      setStatus("unauthenticated");
      throw error;
    }
  }, []);

  const register = useCallback(async (payload: Parameters<typeof registerRequest>[0]) => {
    setStatus("loading");
    try {
      const response = await registerRequest(payload);
      setUser(response.data.user);
      setStatus("authenticated");
    } catch (error) {
      setUser(null);
      setStatus("unauthenticated");
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    await logoutRequest();
    setUser(null);
    setStatus("unauthenticated");
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      login,
      logout,
      refreshSession,
      register,
      status,
      user
    }),
    [login, logout, refreshSession, register, status, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
