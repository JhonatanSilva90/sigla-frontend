import { USER_MOCK } from "@/pages/Users/mocks/user.mock";
import type { Role } from "./roles";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface AuthSession {
  user: AuthUser;
}

const SESSION_KEY = "sigla_auth_session";
const DEMO_PASSWORD = "123456";

export async function mockLogin(email: string, password: string): Promise<AuthSession> {
  await new Promise((resolve) => setTimeout(resolve, 500));

  const normalizedEmail = email.trim().toLowerCase();
  let mockUsers = USER_MOCK;

  const storedUsers = localStorage.getItem("sigla_mock_users");
  if (storedUsers) {
    try {
      mockUsers = JSON.parse(storedUsers);
    } catch {
      localStorage.removeItem("sigla_mock_users");
    }
  }

  const mockUser = mockUsers.find(
    (user) => user.email.toLowerCase() === normalizedEmail,
  );

  if (!mockUser || !mockUser.role || password !== DEMO_PASSWORD) {
    throw new Error("E-mail ou senha inválidos.");
  }

  const session: AuthSession = {
    user: {
      id: mockUser.id,
      name: mockUser.nome,
      email: mockUser.email,
      role: mockUser.role,
    },
  };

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
}
