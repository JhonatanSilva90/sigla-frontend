import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { ProtocolDetails } from "./ProtocolDetails";
import { LicenseTracker } from "./LicenseTracker";
import type { License } from "@/shared/components/LicenseTable/types";

const {
  listMyProtocolsMock,
  getMyProtocolMock,
  listCoordinatorQueueMock,
  getQueuedProtocolMock,
  getAssignedProtocolMock,
} = vi.hoisted(() => ({
  listMyProtocolsMock: vi.fn(),
  getMyProtocolMock: vi.fn(),
  listCoordinatorQueueMock: vi.fn(),
  getQueuedProtocolMock: vi.fn(),
  getAssignedProtocolMock: vi.fn(),
}));

vi.mock("@/shared/components/LicenseTable/remoteApi", () => ({
  listMyProtocols: listMyProtocolsMock,
  getMyProtocol: getMyProtocolMock,
  listCoordinatorQueue: listCoordinatorQueueMock,
  getQueuedProtocol: getQueuedProtocolMock,
  getAssignedProtocol: getAssignedProtocolMock,
  getProtocolApiError: (error: unknown) =>
    error instanceof Error ? error.message : "Request failed",
  downloadProtocolDocument: vi.fn(),
  downloadQueuedProtocolDocument: vi.fn(),
  downloadAssignedProtocolDocument: vi.fn(),
}));

const protocol: License = {
  id: "c345e4a4-a28c-4c46-9e55-bde14a3df457",
  processo: "SIGLA-2026-AB12CD34",
  empreendimento: "Atividade de teste",
  tipoLicenca: "Licença Prévia",
  status: "PROTOCOLADO",
  validade: "",
  dataProtocolo: "2026-12-01",
  protocolOwnerId: "owner-1",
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
    email: "ana@example.com",
    endereco: "",
    numero: "",
    bairro: "",
    municipio: "",
    cep: "",
  },
  tramitacoes: [],
  pareceresTecnicos: [],
  documentos: [],
  observacoes: "Descrição do protocolo",
  titulosEmitidos: [],
  andamentoProcesso: [],
  zipDocumentosUrl: "",
};

describe("technical responsible protocol flow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    listMyProtocolsMock.mockResolvedValue([protocol]);
    getMyProtocolMock.mockResolvedValue(protocol);
    listCoordinatorQueueMock.mockResolvedValue([protocol]);
    getQueuedProtocolMock.mockResolvedValue(protocol);
    getAssignedProtocolMock.mockResolvedValue({
      ...protocol,
      status: "EM_ANDAMENTO",
      analystId: "analyst-1",
    });
  });

  it("retrieves a protocol from the tracker and displays its details", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/technical-responsible/tracker"]}>
        <Routes>
          <Route
            path="/technical-responsible/tracker"
            element={<LicenseTracker />}
          />
          <Route
            path="/technical-responsible/licenses/:id"
            element={<ProtocolDetails />}
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText(protocol.processo)).toBeInTheDocument();
    expect(listMyProtocolsMock).toHaveBeenCalledOnce();

    await user.click(screen.getByRole("button", { name: "Ver" }));

    expect(
      await screen.findByText("Descrição do protocolo"),
    ).toBeInTheDocument();
    expect(getMyProtocolMock).toHaveBeenCalledWith(protocol.id);
    expect(screen.getByText("Atividade de teste")).toBeInTheDocument();
  });

  it("shows a clear error if the protocol cannot be retrieved", async () => {
    getMyProtocolMock.mockRejectedValue(new Error("Protocol not found"));
    render(
      <MemoryRouter
        initialEntries={[
          `/technical-responsible/licenses/${protocol.id}`,
        ]}
      >
        <Routes>
          <Route
            path="/technical-responsible/licenses/:id"
            element={<ProtocolDetails />}
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Protocol not found",
    );
  });

  it("retrieves coordinator protocol details from the triage endpoint", async () => {
    render(
      <MemoryRouter initialEntries={[`/coordinator/protocols/${protocol.id}`]}>
        <Routes>
          <Route
            path="/coordinator/protocols/:id"
            element={<ProtocolDetails audience="coordinator" />}
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText("Descrição do protocolo")).toBeInTheDocument();
    expect(getQueuedProtocolMock).toHaveBeenCalledWith(protocol.id);
    expect(getMyProtocolMock).not.toHaveBeenCalled();
  });

  it("retrieves analyst protocol details through the assigned-protocol endpoint", async () => {
    render(
      <MemoryRouter initialEntries={[`/analyst/licenses/${protocol.id}`]}>
        <Routes>
          <Route
            path="/analyst/licenses/:id"
            element={<ProtocolDetails audience="analyst" />}
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText("Descrição do protocolo")).toBeInTheDocument();
    expect(getAssignedProtocolMock).toHaveBeenCalledWith(protocol.id);
    expect(getMyProtocolMock).not.toHaveBeenCalled();
  });

  it("displays persisted opinions and tramitation history in protocol details", async () => {
    getAssignedProtocolMock.mockResolvedValue({
      ...protocol,
      status: "EM_ANDAMENTO",
      analystId: "analyst-1",
      tramitacoes: [
        {
          data: "2026-12-10",
          descricao: "Parecer técnico registrado: Favorável.",
          orgao: "Análise Técnica",
          actorName: "Analista",
        },
      ],
      pareceresTecnicos: [
        {
          id: "opinion-1",
          requesterName: "Requerente",
          opinionDate: "2026-12-10",
          conclusion: "FAVORABLE",
          justification: "Atende aos requisitos.",
          observations: "",
          analystName: "Analista",
        },
      ],
    });

    render(
      <MemoryRouter initialEntries={[`/analyst/licenses/${protocol.id}`]}>
        <Routes>
          <Route
            path="/analyst/licenses/:id"
            element={<ProtocolDetails audience="analyst" />}
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText("Histórico de tramitações")).toBeInTheDocument();
    expect(screen.getByText("Pareceres técnicos")).toBeInTheDocument();
    expect(
      screen.getByText(
        (_, element) =>
          element?.textContent === "Justificativa: Atende aos requisitos.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText((_, element) => element?.textContent === "Registrado por: Analista"),
    ).toBeInTheDocument();
  });
});
