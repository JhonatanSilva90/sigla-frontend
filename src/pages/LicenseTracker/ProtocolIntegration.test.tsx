import { fireEvent, render, screen } from "@testing-library/react";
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
  getLicenseReadyForIssuanceMock,
  submitRequiredDocumentsMock,
  recordLicenseInspectionMock,
  issueLicenseMock,
} = vi.hoisted(() => ({
  listMyProtocolsMock: vi.fn(),
  getMyProtocolMock: vi.fn(),
  listCoordinatorQueueMock: vi.fn(),
  getQueuedProtocolMock: vi.fn(),
  getAssignedProtocolMock: vi.fn(),
  getLicenseReadyForIssuanceMock: vi.fn(),
  submitRequiredDocumentsMock: vi.fn(),
  recordLicenseInspectionMock: vi.fn(),
  issueLicenseMock: vi.fn(),
}));

vi.mock("@/shared/components/LicenseTable/remoteApi", () => ({
  listMyProtocols: listMyProtocolsMock,
  getMyProtocol: getMyProtocolMock,
  listCoordinatorQueue: listCoordinatorQueueMock,
  getQueuedProtocol: getQueuedProtocolMock,
  getAssignedProtocol: getAssignedProtocolMock,
  getLicenseReadyForIssuance: getLicenseReadyForIssuanceMock,
  submitRequiredDocuments: submitRequiredDocumentsMock,
  recordLicenseInspection: recordLicenseInspectionMock,
  issueLicense: issueLicenseMock,
  getProtocolApiError: (error: unknown) =>
    error instanceof Error ? error.message : "Request failed",
  downloadProtocolDocument: vi.fn(),
  downloadQueuedProtocolDocument: vi.fn(),
  downloadAssignedProtocolDocument: vi.fn(),
  downloadIssuanceQueueProtocolDocument: vi.fn(),
  downloadIssuedLicense: vi.fn(),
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
  vistorias: [],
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
    getLicenseReadyForIssuanceMock.mockResolvedValue({
      ...protocol,
      status: "VISTORIA",
      pareceresTecnicos: [
        {
          id: "opinion-1",
          requesterName: "Requerente",
          opinionDate: "2026-12-09",
          conclusion: "FAVORABLE",
          justification: "Atende aos requisitos.",
          observations: "",
        },
      ],
      vistorias: [
        {
          id: "inspection-1",
          analystId: "analyst-1",
          analystName: "Analista",
          technicalOpinionId: "opinion-1",
          inspectionDate: "2026-12-10",
          approved: true,
          observations: "",
          createdAt: "2026-12-10T12:00:00.000Z",
        },
      ],
    });
    issueLicenseMock.mockResolvedValue({
      ...protocol,
      status: "LICENCIADA",
      licencaEmitida: {
        numeroControle: "SIGLA-LIC-2026-ABCDEF012345",
        dataEmissao: "2026-12-10",
        validade: "2028-12-10",
        nomeArquivo: "licenca.pdf",
        emitidaPor: "Coordenador",
      },
    });
    submitRequiredDocumentsMock.mockResolvedValue({
      ...protocol,
      status: "EM_ANDAMENTO",
    });
    recordLicenseInspectionMock.mockResolvedValue({
      id: "inspection-1",
      analystId: "analyst-1",
      analystName: "Analista",
      technicalOpinionId: "opinion-1",
      inspectionDate: "2026-12-10",
      approved: false,
      observations: "Ajustar acesso.",
      createdAt: "2026-12-10T12:00:00.000Z",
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

  it("allows the owner to send complementary documents when pendencies are open", async () => {
    const user = userEvent.setup();
    getMyProtocolMock.mockResolvedValue({
      ...protocol,
      status: "NOTIFICACAO_PENDENCIAS",
    });
    render(
      <MemoryRouter
        initialEntries={[`/technical-responsible/licenses/${protocol.id}`]}
      >
        <Routes>
          <Route
            path="/technical-responsible/licenses/:id"
            element={<ProtocolDetails />}
          />
        </Routes>
      </MemoryRouter>,
    );

    const file = new File(["complemento"], "complemento.pdf", {
      type: "application/pdf",
    });
    await user.upload(
      await screen.findByLabelText("Documentos complementares"),
      file,
    );
    await user.click(screen.getByRole("button", { name: "Enviar documentos" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Documentos complementares enviados para análise.",
    );
    expect(submitRequiredDocumentsMock).toHaveBeenCalledWith(protocol.id, [
      { name: "complemento.pdf", file },
    ]);
  });

  it("allows the assigned analyst to record a failed inspection", async () => {
    const user = userEvent.setup();
    const inspectionProtocol = {
      ...protocol,
      status: "VISTORIA" as const,
      analystId: "analyst-1",
      pareceresTecnicos: [
        {
          id: "opinion-1",
          requesterName: "Requerente",
          opinionDate: "2026-12-09",
          conclusion: "FAVORABLE" as const,
          justification: "Atende aos requisitos.",
          observations: "",
        },
      ],
    };
    getAssignedProtocolMock
      .mockResolvedValueOnce(inspectionProtocol)
      .mockResolvedValueOnce({
        ...inspectionProtocol,
        status: "NOTIFICACAO_PENDENCIAS",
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

    await user.click(
      await screen.findByRole("button", {
        name: "Reprovar e solicitar complementos",
      }),
    );

    expect(recordLicenseInspectionMock).toHaveBeenCalledWith(protocol.id, {
      inspectionDate: expect.any(String),
      approved: false,
      observations: "",
    });
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Vistoria reprovada. O processo retornou para pendências.",
    );
  });

  it("allows the coordinator to generate a license after an approved inspection", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter
        initialEntries={[`/coordinator/issuance/${protocol.id}`]}
      >
        <Routes>
          <Route
            path="/coordinator/issuance/:id"
            element={<ProtocolDetails audience="issuance" />}
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText("Emitir licença")).toBeInTheDocument();
    expect(screen.queryByText("Resultado da vistoria")).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Válida até"), {
      target: { value: "2028-12-10" },
    });
    await user.click(
      screen.getByRole("button", { name: "Gerar e emitir licença" }),
    );

    expect(issueLicenseMock).toHaveBeenCalledWith(protocol.id, {
      dataEmissao: expect.any(String),
      validade: "2028-12-10",
    });
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Licença emitida e disponibilizada ao responsável técnico.",
    );
    expect(screen.getByText("SIGLA-LIC-2026-ABCDEF012345")).toBeInTheDocument();
  });

  it("shows the issued license and PDF download action to its technical owner", async () => {
    getMyProtocolMock.mockResolvedValue({
      ...protocol,
      status: "LICENCIADA",
      validade: "2028-12-10",
      licencaEmitida: {
        numeroControle: "SIGLA-LIC-2026-ABCDEF012345",
        dataEmissao: "2026-12-10",
        validade: "2028-12-10",
        nomeArquivo: "licenca.pdf",
        emitidaPor: "Coordenador",
      },
    });
    render(
      <MemoryRouter
        initialEntries={[`/technical-responsible/licenses/${protocol.id}`]}
      >
        <Routes>
          <Route
            path="/technical-responsible/licenses/:id"
            element={<ProtocolDetails />}
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText("Licença emitida")).toBeInTheDocument();
    expect(screen.getByText("SIGLA-LIC-2026-ABCDEF012345")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Baixar licença PDF" }),
    ).toBeInTheDocument();
  });
});
