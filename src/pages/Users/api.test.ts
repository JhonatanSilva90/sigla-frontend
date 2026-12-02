import { AxiosHeaders, type AxiosResponse } from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { apiMock } = vi.hoisted(() => ({
  apiMock: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock("@/services/api", () => ({ api: apiMock }));

import {
  createUser,
  deleteUser,
  getUserApiError,
  getUserById,
  listUsers,
  updateUser,
} from "./api";

function axiosResponse<T>(data: T): AxiosResponse<T> {
  return {
    data,
    status: 200,
    statusText: "OK",
    headers: {},
    config: { headers: new AxiosHeaders() },
  };
}

const apiUser = {
  id: "c345e4a4-a28c-4c46-9e55-bde14a3df457",
  name: "Ana Teipal",
  email: "ana@example.com",
  role: "COORDINATOR" as const,
  cpf: "123.456.789-10",
  formacao: "Engenharia",
  numeroRegistro: "12345",
  dataValidadeCadastro: "2026-12-31",
  active: true,
};

describe("user API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("maps users returned by the list endpoint to frontend fields", async () => {
    apiMock.get.mockResolvedValue(axiosResponse([apiUser]));

    await expect(listUsers()).resolves.toEqual([
      {
        id: apiUser.id,
        nome: apiUser.name,
        email: apiUser.email,
        role: apiUser.role,
        cpf: apiUser.cpf,
        formacao: apiUser.formacao,
        numeroRegistro: apiUser.numeroRegistro,
        dataValidadeCadastro: apiUser.dataValidadeCadastro,
        active: true,
      },
    ]);
    expect(apiMock.get).toHaveBeenCalledWith("/users");
  });

  it("maps null optional user fields to empty strings", async () => {
    apiMock.get.mockResolvedValue(
      axiosResponse({
        ...apiUser,
        cpf: null,
        formacao: null,
        numeroRegistro: null,
        dataValidadeCadastro: null,
      }),
    );

    await expect(getUserById(apiUser.id)).resolves.toMatchObject({
      id: apiUser.id,
      cpf: "",
      formacao: "",
      numeroRegistro: "",
      dataValidadeCadastro: "",
    });
    expect(apiMock.get).toHaveBeenCalledWith(`/users/${apiUser.id}`);
  });

  it("sends backend field names when creating a user", async () => {
    apiMock.post.mockResolvedValue(axiosResponse(apiUser));

    const user = await createUser({
      nome: "Ana Teipal",
      email: "ana@example.com",
      password: "initial-password",
      role: "COORDINATOR",
      cpf: "123.456.789-10",
      formacao: "Engenharia",
      numeroRegistro: "12345",
      dataValidadeCadastro: "2026-12-31",
    });

    expect(apiMock.post).toHaveBeenCalledWith("/users", {
      name: "Ana Teipal",
      email: "ana@example.com",
      password: "initial-password",
      role: "COORDINATOR",
      cpf: "123.456.789-10",
      formacao: "Engenharia",
      numeroRegistro: "12345",
      dataValidadeCadastro: "2026-12-31",
    });
    expect(user.nome).toBe("Ana Teipal");
  });

  it("sends only provided fields when updating a user", async () => {
    apiMock.put.mockResolvedValue(axiosResponse(apiUser));

    await updateUser(apiUser.id, {
      nome: "Updated Name",
      password: "new-password",
    });

    expect(apiMock.put).toHaveBeenCalledWith(`/users/${apiUser.id}`, {
      name: "Updated Name",
      password: "new-password",
    });
  });

  it("deletes a user using its UUID", async () => {
    apiMock.delete.mockResolvedValue(axiosResponse(undefined));

    await expect(deleteUser(apiUser.id)).resolves.toBeUndefined();
    expect(apiMock.delete).toHaveBeenCalledWith(`/users/${apiUser.id}`);
  });

  it("extracts API errors and provides clear fallbacks", () => {
    const apiError = Object.assign(new Error("Request failed"), {
      isAxiosError: true,
      response: { data: { error: "Email already in use" } },
    });

    expect(getUserApiError(apiError)).toBe("Email already in use");
    expect(getUserApiError(new Error("Unexpected failure"))).toBe(
      "Unexpected failure",
    );
    expect(getUserApiError("unknown")).toBe(
      "Não foi possível concluir a operação com usuários.",
    );
  });

  it("uses the API message if the error field is absent", () => {
    const apiError = Object.assign(new Error("Request failed"), {
      isAxiosError: true,
      response: { data: { message: "Invalid request" } },
    });

    expect(getUserApiError(apiError)).toBe("Invalid request");
  });
});
