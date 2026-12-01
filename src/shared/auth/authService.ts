import { api } from "@/services/api";
import type { Role } from "./roles";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface AuthSession {
  user: AuthUser;
}

const SESSION_KEY = "sigla_auth_session";
const TOKEN_KEY = "sigla_auth_token";

export async function mockLogin(email: string, password: string): Promise<AuthSession> {
  try {
    const response = await api.post<{
      token: string;
      user: AuthUser;
    }>("/auth/login", { email, password });

    const session: AuthSession = { user: response.data.user };
    localStorage.setItem(TOKEN_KEY, response.data.token);
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  } catch (error: unknown) {
    if (error && typeof error === "object" && "response" in error) {
      const responseError = error as {
        response?: { data?: { error?: string } };
      };
      throw new Error(
        responseError.response?.data?.error || "E-mail ou senha inválidos.",
      );
    }
    throw new Error("Não foi possível conectar ao servidor.");
  }
}

export async function getAuthenticatedSession(): Promise<AuthSession> {
  const response = await api.get<{ user: AuthUser }>("/auth/me");
  const session: AuthSession = { user: response.data.user };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export function getStoredSession(): AuthSession | null {
  const stored = localStorage.getItem(SESSION_KEY);
  if (!stored) return null;

  try {
    return JSON.parse(stored) as AuthSession;
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export function mockLogout(): void {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(TOKEN_KEY);
}
