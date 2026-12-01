import { useCallback, useState, type ReactNode } from "react";
import {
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
