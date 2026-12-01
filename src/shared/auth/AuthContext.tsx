import { useCallback, useEffect, useState, type ReactNode } from "react";
import {
  getAuthenticatedSession,
  getStoredSession,
  mockLogin,
  mockLogout,
  type AuthSession,
} from "./authService";
import { AuthContext } from "./auth-context";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() =>
    getStoredSession(),
  );

  useEffect(() => {
    const token = localStorage.getItem("sigla_auth_token");
    if (!token) return;

    let mounted = true;
    getAuthenticatedSession()
      .then((nextSession) => mounted && setSession(nextSession))
      .catch(() => {
        mockLogout();
        if (mounted) setSession(null);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const nextSession = await mockLogin(email, password);
    setSession(nextSession);
    return nextSession.user;
  }, []);

  const logout = useCallback(() => {
    mockLogout();
    setSession(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user: session?.user ?? null,
        isAuthenticated: Boolean(session?.user),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
