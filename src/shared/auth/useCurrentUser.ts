import { useAuth } from "./auth-context";

export function useCurrentUser() {
  const { user } = useAuth();

  if (!user) {
    throw new Error("useCurrentUser requer um usuário autenticado.");
  }

  return { role: user.role, user } as const;
}
