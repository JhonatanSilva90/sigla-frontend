import axios from "axios";
import { api } from "@/services/api";
import type { Role } from "@/shared/auth/roles";
import type { UserDTO } from "./types";

interface ApiUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  cpf: string | null;
  formacao: string | null;
  numeroRegistro: string | null;
  dataValidadeCadastro: string | null;
  active?: boolean;
}

export interface UserInput {
  nome?: string;
  email?: string;
  cpf?: string;
  role?: Role;
  formacao?: string;
  numeroRegistro?: string;
  dataValidadeCadastro?: string;
  password?: string;
}

export interface NewUserInput extends UserInput {
  nome: string;
  email: string;
  role: Role;
  password: string;
}

function toUserDTO(user: ApiUser): UserDTO {
  return {
    id: user.id,
    nome: user.name,
    email: user.email,
    role: user.role,
    cpf: user.cpf ?? "",
    formacao: user.formacao ?? "",
    numeroRegistro: user.numeroRegistro ?? "",
    dataValidadeCadastro: user.dataValidadeCadastro ?? "",
    ...(user.active !== undefined && { active: user.active }),
  };
}

function toApiInput(user: UserInput) {
  return {
    ...(user.nome !== undefined && { name: user.nome }),
    ...(user.email !== undefined && { email: user.email }),
    ...(user.cpf !== undefined && { cpf: user.cpf }),
    ...(user.role !== undefined && { role: user.role }),
    ...(user.formacao !== undefined && { formacao: user.formacao }),
    ...(user.numeroRegistro !== undefined && {
      numeroRegistro: user.numeroRegistro,
    }),
    ...(user.dataValidadeCadastro !== undefined && {
      dataValidadeCadastro: user.dataValidadeCadastro,
    }),
    ...(user.password !== undefined && { password: user.password }),
  };
}

export function getUserApiError(error: unknown): string {
  if (axios.isAxiosError<{ error?: string; message?: string }>(error)) {
    return (
      error.response?.data?.error ??
      error.response?.data?.message ??
      "Não foi possível concluir a operação com usuários."
    );
  }

  return error instanceof Error
    ? error.message
    : "Não foi possível concluir a operação com usuários.";
}

export async function listUsers(): Promise<UserDTO[]> {
  const response = await api.get<ApiUser[]>("/users");
  return response.data.map(toUserDTO);
}

export async function getUserById(id: string): Promise<UserDTO> {
  const response = await api.get<ApiUser>(`/users/${encodeURIComponent(id)}`);
  return toUserDTO(response.data);
}

export async function createUser(user: NewUserInput): Promise<UserDTO> {
  const response = await api.post<ApiUser>("/users", toApiInput(user));
  return toUserDTO(response.data);
}

export async function updateUser(
  id: string,
  user: UserInput,
): Promise<UserDTO> {
  const response = await api.put<ApiUser>(
    `/users/${encodeURIComponent(id)}`,
    toApiInput(user),
  );
  return toUserDTO(response.data);
}

export async function deleteUser(id: string): Promise<void> {
  await api.delete(`/users/${encodeURIComponent(id)}`);
}
