import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { deleteUser, listUsers } from "../api";
import { useUsers } from "./useUsers";

vi.mock("../api", () => ({
  deleteUser: vi.fn(),
  getUserApiError: (error: unknown) =>
    error instanceof Error ? error.message : "Request failed",
  listUsers: vi.fn(),
}));

const users = [
  {
    id: "uuid-1",
    nome: "Ana Teipal",
    email: "ana@example.com",
    cpf: "111-111",
    role: "COORDINATOR" as const,
  },
  {
    id: "uuid-2",
    nome: "Beatriz Souza",
    email: "bia@example.com",
    cpf: "222-222",
    role: "ANALYST" as const,
  },
];

describe("useUsers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listUsers).mockResolvedValue(users);
    vi.mocked(deleteUser).mockResolvedValue();
  });

  it("loads users and clears the loading state", async () => {
    const { result } = renderHook(() => useUsers());

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    expect(result.current.users).toEqual(users);
    expect(result.current.error).toBeNull();
  });

  it("exposes list failures to the UI", async () => {
    vi.mocked(listUsers).mockRejectedValue(new Error("Could not load users"));
    const { result } = renderHook(() => useUsers());

    await waitFor(() => {
      expect(result.current.error).toBe("Could not load users");
    });
    expect(result.current.loading).toBe(false);
    expect(result.current.users).toEqual([]);
  });

  it("filters users by name, CPF, and email without case sensitivity", async () => {
    const { result } = renderHook(() => useUsers());

    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => {
      result.current.setNomeFilter("BEATRIZ");
    });
    expect(result.current.users.map((user) => user.id)).toEqual(["uuid-2"]);

    act(() => {
      result.current.setNomeFilter("");
      result.current.setCpfFilter("111");
    });
    expect(result.current.users.map((user) => user.id)).toEqual(["uuid-1"]);

    act(() => {
      result.current.setCpfFilter("");
      result.current.setEmailFilter("BIA@EXAMPLE");
    });
    expect(result.current.users.map((user) => user.id)).toEqual(["uuid-2"]);
  });

  it("removes a user from the list after successful deletion", async () => {
    const { result } = renderHook(() => useUsers());
    await waitFor(() => expect(result.current.loading).toBe(false));

    let removed = false;
    await act(async () => {
      removed = await result.current.removeUser("uuid-1");
    });

    expect(removed).toBe(true);
    expect(deleteUser).toHaveBeenCalledWith("uuid-1");
    expect(result.current.users.map((user) => user.id)).toEqual(["uuid-2"]);
    expect(result.current.error).toBeNull();
  });

  it("keeps the user and exposes an error when deletion fails", async () => {
    vi.mocked(deleteUser).mockRejectedValue(new Error("Delete failed"));
    const { result } = renderHook(() => useUsers());
    await waitFor(() => expect(result.current.loading).toBe(false));

    let removed = true;
    await act(async () => {
      removed = await result.current.removeUser("uuid-1");
    });

    expect(removed).toBe(false);
    expect(result.current.users).toEqual(users);
    expect(result.current.error).toBe("Delete failed");
  });

  it("paginates users in pages of ten", async () => {
    const manyUsers = Array.from({ length: 11 }, (_, index) => ({
      id: `uuid-${index + 1}`,
      nome: `User ${index + 1}`,
      email: `user${index + 1}@example.com`,
      cpf: `${index + 1}`,
      role: "ANALYST" as const,
    }));
    vi.mocked(listUsers).mockResolvedValue(manyUsers);
    const { result } = renderHook(() => useUsers());

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.totalPages).toBe(2);
    expect(result.current.users).toHaveLength(10);

    act(() => {
      result.current.setPage(2);
    });
    expect(result.current.users.map((user) => user.id)).toEqual(["uuid-11"]);
  });
});
