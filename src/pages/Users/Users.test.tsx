import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { Users } from "./Users";

const { useUsersMock, roleState } = vi.hoisted(() => ({
  useUsersMock: vi.fn(),
  roleState: { current: "ADMINISTRATIVE" },
}));

vi.mock("./hooks/useUsers", () => ({ useUsers: useUsersMock }));
vi.mock("@/shared/auth/useCurrentUser", () => ({
  useCurrentUser: () => ({ role: roleState.current }),
}));

const userRecord = {
  id: "c345e4a4-a28c-4c46-9e55-bde14a3df457",
  nome: "Ana Teipal",
  email: "ana@example.com",
  cpf: "123.456.789-10",
  role: "COORDINATOR" as const,
  formacao: "Engenharia",
  numeroRegistro: "12345",
  dataValidadeCadastro: "2026-12-31",
};

function usersHookState(overrides: Record<string, unknown> = {}) {
  return {
    users: [userRecord],
    totalPages: 1,
    page: 1,
    loading: false,
    error: null,
    nomeFilter: "",
    cpfFilter: "",
    emailFilter: "",
    setNomeFilter: vi.fn(),
    setCpfFilter: vi.fn(),
    setEmailFilter: vi.fn(),
    setPage: vi.fn(),
    removeUser: vi.fn().mockResolvedValue(true),
    ...overrides,
  };
}

function renderUsers() {
  return render(
    <MemoryRouter initialEntries={["/users"]}>
      <Routes>
        <Route path="/users" element={<Users />} />
        <Route path="/users/new" element={<p>New user route</p>} />
        <Route path="/users/:id/edit" element={<p>Edit user route</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("Users page", () => {
  beforeEach(() => {
    roleState.current = "ADMINISTRATIVE";
    useUsersMock.mockReset();
    useUsersMock.mockReturnValue(usersHookState());
  });

  it("shows loading and list errors", () => {
    useUsersMock.mockReturnValue(
      usersHookState({ loading: true, error: "Could not load users" }),
    );
    renderUsers();

    expect(screen.getByRole("progressbar")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Could not load users");
  });

  it("allows a coordinator to create users but not manage existing users", async () => {
    roleState.current = "COORDINATOR";
    const user = userEvent.setup();
    renderUsers();

    expect(
      screen.getByRole("button", { name: "+ Adicionar Usuário" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("columnheader", { name: "Ações" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Editar usuário" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Excluir usuário" })).toBeNull();

    await user.click(screen.getByRole("button", { name: "+ Adicionar Usuário" }));
    expect(screen.getByText("New user route")).toBeInTheDocument();
  });

  it("hides create and management actions from an analyst", () => {
    roleState.current = "ANALYST";
    renderUsers();

    expect(
      screen.queryByRole("button", { name: "+ Adicionar Usuário" }),
    ).toBeNull();
    expect(screen.queryByRole("columnheader", { name: "Ações" })).toBeNull();
    expect(screen.getByText("Ana Teipal")).toBeInTheDocument();
  });

  it("allows an administrator to navigate to edit", async () => {
    const user = userEvent.setup();
    const removeUser = vi.fn().mockResolvedValue(true);
    useUsersMock.mockReturnValue(usersHookState({ removeUser }));
    renderUsers();

    await user.click(screen.getByRole("button", { name: "Editar usuário" }));
    expect(screen.getByText("Edit user route")).toBeInTheDocument();
  });

  it("keeps the confirmation open when deletion does not succeed", async () => {
    const user = userEvent.setup();
    const removeUser = vi.fn().mockResolvedValue(false);
    useUsersMock.mockReturnValue(usersHookState({ removeUser }));
    renderUsers();

    await user.click(screen.getByRole("button", { name: "Excluir usuário" }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText(/Ana Teipal será excluído/)).toBeInTheDocument();

    await user.click(within(dialog).getByRole("button", { name: "Excluir" }));
    expect(removeUser).toHaveBeenCalledWith(userRecord.id);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("closes the confirmation after successful deletion", async () => {
    const user = userEvent.setup();
    const removeUser = vi.fn().mockResolvedValue(true);
    useUsersMock.mockReturnValue(usersHookState({ removeUser }));
    renderUsers();

    await user.click(screen.getByRole("button", { name: "Excluir usuário" }));
    await user.click(
      within(screen.getByRole("dialog")).getByRole("button", { name: "Excluir" }),
    );

    expect(removeUser).toHaveBeenCalledWith(userRecord.id);
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });
  });
});
