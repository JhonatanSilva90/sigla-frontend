import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import type { License } from "@/shared/components/LicenseTable/types";
import { AnalystLicenseQueue } from "./AnalystLicenseQueue";

const { listAssignedProtocolsMock } = vi.hoisted(() => ({
  listAssignedProtocolsMock: vi.fn(),
}));

vi.mock("@/shared/components/LicenseTable/remoteApi", () => ({
  getProtocolApiError: (error: unknown) =>
    error instanceof Error ? error.message : "Request failed",
  listAssignedProtocols: listAssignedProtocolsMock,
}));

const protocol: License = {
  id: "license-1",
  processo: "SIGLA-2026-AB12CD34",
  empreendimento: "Atividade de teste",
  tipoLicenca: "Licença Prévia",
  status: "EM_ANDAMENTO",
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

describe("AnalystLicenseQueue", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    listAssignedProtocolsMock.mockResolvedValue([protocol]);
  });

  it("lists assigned protocols and opens protocol details", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/analyst/licenses"]}>
        <Routes>
          <Route path="/analyst/licenses" element={<AnalystLicenseQueue />} />
          <Route
            path="/analyst/licenses/:id"
            element={<div>Detalhes atribuídos</div>}
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText(protocol.processo)).toBeInTheDocument();
    expect(screen.getByText("Ana Teipal")).toBeInTheDocument();
    expect(listAssignedProtocolsMock).toHaveBeenCalledOnce();

    await user.click(screen.getByRole("button", { name: "Ver" }));
    expect(screen.getByText("Detalhes atribuídos")).toBeInTheDocument();
  });

  it("shows loading errors and an empty state explicitly", async () => {
    listAssignedProtocolsMock.mockRejectedValue(new Error("Queue unavailable"));
    const { unmount } = render(
      <MemoryRouter>
        <AnalystLicenseQueue />
      </MemoryRouter>,
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Queue unavailable",
    );
    unmount();

    listAssignedProtocolsMock.mockResolvedValue([]);
    render(
      <MemoryRouter>
        <AnalystLicenseQueue />
      </MemoryRouter>,
    );
    expect(
      await screen.findByText("Nenhum protocolo foi atribuído a você."),
    ).toBeInTheDocument();
  });
});
