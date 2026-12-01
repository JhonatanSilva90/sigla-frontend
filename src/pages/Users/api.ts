import { USER_MOCK } from "./mocks/user.mock";
import type { UserDTO } from "./types";

const STORAGE_KEY = "sigla_mock_users";

function getInitialUsers(): UserDTO[] {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return USER_MOCK.map((user) => ({ ...user }));

  try {
    return JSON.parse(stored) as UserDTO[];
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return USER_MOCK.map((user) => ({ ...user }));
  }
}

let users = getInitialUsers();

function saveUsers() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

export async function listUsers(): Promise<UserDTO[]> {
  await new Promise((resolve) => setTimeout(resolve, 150));
  return users.map((user) => ({ ...user }));
}

export async function getUserById(id: number): Promise<UserDTO | undefined> {
  await new Promise((resolve) => setTimeout(resolve, 100));
  const user = users.find((item) => item.id === id);
  return user ? { ...user } : undefined;
}

export async function createUser(user: Partial<UserDTO>): Promise<UserDTO> {
  await new Promise((resolve) => setTimeout(resolve, 200));
  const nextId = users.reduce((max, item) => Math.max(max, item.id), 0) + 1;
  const created = { id: nextId, nome: "", cpf: "", email: "", ...user } as UserDTO;
  users = [...users, created];
  saveUsers();
  return { ...created };
}

export async function updateUser(id: number, user: Partial<UserDTO>): Promise<UserDTO> {
  await new Promise((resolve) => setTimeout(resolve, 200));
  let updated: UserDTO | undefined;

  users = users.map((item) => {
    if (item.id !== id) return item;
    updated = { ...item, ...user, id };
    return updated;
  });

  if (!updated) throw new Error("Usuário não encontrado.");
  saveUsers();
  return { ...updated };
}

export async function deleteUser(id: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 200));
  users = users.filter((item) => item.id !== id);
  saveUsers();
}
