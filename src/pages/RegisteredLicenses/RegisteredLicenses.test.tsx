import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import type { License } from "@/shared/components/LicenseTable/types";
import { RegisteredLicenses } from "./RegisteredLicenses";

const { listCoordinatorQueueMock } = vi.hoisted(() => ({
  listCoordinatorQueueMock: vi.fn(),
}));

vi.mock("@/shared/components/LicenseTable/remoteApi", () => ({
  listCoordinatorQueue: listCoordinatorQueueMock,
  getProtocolApiError: (error: unknown) =>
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

describe("RegisteredLicenses", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    listCoordinatorQueueMock.mockResolvedValue([protocol]);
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
});
