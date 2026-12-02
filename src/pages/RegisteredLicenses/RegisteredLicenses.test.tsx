import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import type { License } from "@/shared/components/LicenseTable/types";
import type { UserDTO } from "@/pages/Users/types";
import { RegisteredLicenses } from "./RegisteredLicenses";

const {
  listCoordinatorQueueMock,
  assignProtocolToAnalystMock,
  listUsersMock,
} = vi.hoisted(() => ({
  listCoordinatorQueueMock: vi.fn(),
  assignProtocolToAnalystMock: vi.fn(),
  listUsersMock: vi.fn(),
}));

vi.mock("@/shared/components/LicenseTable/remoteApi", () => ({
  assignProtocolToAnalyst: assignProtocolToAnalystMock,
  listCoordinatorQueue: listCoordinatorQueueMock,
  getProtocolApiError: (error: unknown) =>
    error instanceof Error ? error.message : "Request failed",
}));

vi.mock("@/pages/Users/api", () => ({
  listUsers: listUsersMock,
  getUserApiError: (error: unknown) =>
    error instanceof Error ? error.message : "Request failed",
}));

const protocol: License = {
  id: "license-1",
  processo: "SIGLA-2026-AB12CD34",
  empreendimento: "Atividade de teste",
  tipoLicenca: "Licença Prévia",
  status: "PROTOCOLADO",
  validade: "",
  dataProtocolo: "2026-12-01",
  protocolOwnerName: "Ana Teipal",
  cliente: { nome: "", cpf: "", email: "", telefone: "" },
  responsavelTecnico: {
    nome: "Ana Teipal",
    cpf: "",
    rg: "",
    sexo: "",
    dataNascimento: "",
    naturalidade: "",
    nacionalidade: "",
    profissao: "",
    conselho: "",
    registroConselho: "",
    especializacoes: "",
    telefone: "",
    celular: "",
    email: "",
    endereco: "",
    numero: "",
    bairro: "",
    municipio: "",
    cep: "",
  },
  tramitacoes: [],
  documentos: [],
  observacoes: "",
  titulosEmitidos: [],
  andamentoProcesso: [],
  zipDocumentosUrl: "",
};

const analyst: UserDTO = {
  id: "analyst-1",
  nome: "Analista",
  cpf: "",
  email: "analyst@example.com",
  role: "ANALYST",
  active: true,
};

describe("RegisteredLicenses", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    listCoordinatorQueueMock.mockResolvedValue([protocol]);
    listUsersMock.mockResolvedValue([analyst]);
    assignProtocolToAnalystMock.mockResolvedValue({
      ...protocol,
      status: "EM_ANDAMENTO",
      analystId: analyst.id,
      assignedAnalystName: analyst.nome,
    });
  });

  it("loads real queued protocols and opens their details", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/coordinator/protocols"]}>
        <Routes>
          <Route
            path="/coordinator/protocols"
            element={<RegisteredLicenses />}
          />
          <Route
            path="/coordinator/protocols/:id"
            element={<div>Detalhes do protocolo</div>}
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText(protocol.processo)).toBeInTheDocument();
    expect(screen.getByText("Ana Teipal")).toBeInTheDocument();
    expect(listCoordinatorQueueMock).toHaveBeenCalledOnce();

    await user.click(screen.getByRole("button", { name: "Ver" }));
    expect(screen.getByText("Detalhes do protocolo")).toBeInTheDocument();
  });

  it("displays an API error when the queue cannot be loaded", async () => {
    listCoordinatorQueueMock.mockRejectedValue(new Error("Queue unavailable"));
    render(
      <MemoryRouter>
        <RegisteredLicenses />
      </MemoryRouter>,
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Queue unavailable",
    );
  });

  it("shows an empty state when there are no protocols awaiting triage", async () => {
    listCoordinatorQueueMock.mockResolvedValue([]);
    render(
      <MemoryRouter>
        <RegisteredLicenses />
      </MemoryRouter>,
    );

    expect(
      await screen.findByText("Nenhum protocolo aguardando triagem no momento."),
    ).toBeInTheDocument();
  });

  it("assigns an active analyst and removes the advanced protocol from the queue", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/coordinator/protocols"]}>
        <RegisteredLicenses />
      </MemoryRouter>,
    );

    expect(await screen.findByText(protocol.processo)).toBeInTheDocument();
    await user.click(
      screen.getByRole("combobox", {
        name: `Selecionar analista para ${protocol.processo}`,
      }),
    );
    await user.click(await screen.findByRole("option", { name: analyst.nome }));
    await user.click(
      screen.getByRole("button", { name: "Enviar para análise" }),
    );

    expect(assignProtocolToAnalystMock).toHaveBeenCalledWith(
      protocol.id,
      analyst.id,
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Processo SIGLA-2026-AB12CD34 enviado para análise para Analista.",
    );
    expect(screen.queryByText(protocol.processo)).not.toBeInTheDocument();
  });

  it("does not offer inactive analysts", async () => {
    const user = userEvent.setup();
    listUsersMock.mockResolvedValue([
      analyst,
      { ...analyst, id: "inactive-analyst", nome: "Inativo", active: false },
    ]);
    render(
      <MemoryRouter initialEntries={["/coordinator/protocols"]}>
        <RegisteredLicenses />
      </MemoryRouter>,
    );

    await user.click(
      await screen.findByRole("combobox", {
        name: `Selecionar analista para ${protocol.processo}`,
      }),
    );

    expect(await screen.findByRole("option", { name: "Analista" })).toBeVisible();
    expect(screen.queryByRole("option", { name: "Inativo" })).not.toBeInTheDocument();
  });

  it("keeps the protocol in the queue and reports assignment failures", async () => {
    const user = userEvent.setup();
    assignProtocolToAnalystMock.mockRejectedValue(new Error("Assignment failed"));
    render(
      <MemoryRouter initialEntries={["/coordinator/protocols"]}>
        <RegisteredLicenses />
      </MemoryRouter>,
    );

    await user.click(
      await screen.findByRole("combobox", {
        name: `Selecionar analista para ${protocol.processo}`,
      }),
    );
    await user.click(await screen.findByRole("option", { name: analyst.nome }));
    await user.click(
      screen.getByRole("button", { name: "Enviar para análise" }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Assignment failed",
    );
    expect(screen.getByText(protocol.processo)).toBeInTheDocument();
  });
});
