import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { UserForm } from "./UserForm";
import { createUser } from "@/pages/Users/api";

vi.mock("@/shared/auth/useCurrentUser", () => ({
  useCurrentUser: () => ({
    role: "SECRETARY",
    user: {
      id: "secretary-id",
      name: "Secretary",
      email: "secretary@example.com",
      role: "SECRETARY",
    },
  }),
}));

vi.mock("@/pages/Users/api", () => ({
  createUser: vi.fn(),
  getUserApiError: (error: unknown) =>
    error instanceof Error ? error.message : "Request failed",
  getUserById: vi.fn(),
  updateUser: vi.fn(),
}));

describe("UserForm", () => {
  beforeEach(() => {
    vi.mocked(createUser).mockResolvedValue({
      id: "created-user-id",
      nome: "New User",
      email: "new@example.com",
      cpf: "",
      role: "ANALYST",
    });
  });

  it("requires an initial password and submits a real user creation", async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={["/users/new"]}>
        <Routes>
          <Route path="/users/new" element={<UserForm />} />
        </Routes>
      </MemoryRouter>,
    );

    const saveButton = screen.getByRole("button", { name: "Salvar" });
    expect(saveButton).toBeDisabled();

    await user.type(screen.getByLabelText("Nome"), "New User");
    await user.type(screen.getByLabelText("E-mail"), "new@example.com");
    expect(saveButton).toBeDisabled();

    await user.type(screen.getByLabelText("Senha inicial"), "temporary-pass");
    expect(saveButton).toBeEnabled();

    await user.click(saveButton);

    await waitFor(() => {
      expect(createUser).toHaveBeenCalledWith(
        expect.objectContaining({
          nome: "New User",
          email: "new@example.com",
          password: "temporary-pass",
          role: "ANALYST",
        }),
      );
    });
  });
});
