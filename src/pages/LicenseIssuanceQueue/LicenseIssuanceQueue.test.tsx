import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import type { License } from "@/shared/components/LicenseTable/types";
import { LicenseIssuanceQueue } from "./LicenseIssuanceQueue";

const { listLicensesReadyForIssuanceMock } = vi.hoisted(() => ({
  listLicensesReadyForIssuanceMock: vi.fn(),
}));

vi.mock("@/shared/components/LicenseTable/remoteApi", () => ({
  listLicensesReadyForIssuance: listLicensesReadyForIssuanceMock,
  getProtocolApiError: (error: unknown) =>
    error instanceof Error ? error.message : "Request failed",
}));

const protocol = {
  id: "license-1",
  processo: "SIGLA-2026-AB12CD34",
  empreendimento: "Atividade de teste",
  tipoLicenca: "Licença Prévia",
  status: "VISTORIA",
  validade: "",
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
} satisfies License;

describe("LicenseIssuanceQueue", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    listLicensesReadyForIssuanceMock.mockResolvedValue([protocol]);
  });

  it("lists processes with approved inspections and opens the issuance form", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/coordinator/issuance"]}>
        <Routes>
          <Route
            path="/coordinator/issuance"
            element={<LicenseIssuanceQueue />}
          />
          <Route
            path="/coordinator/issuance/:id"
            element={<div>Formulário de emissão</div>}
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText(protocol.processo)).toBeInTheDocument();
    expect(listLicensesReadyForIssuanceMock).toHaveBeenCalledOnce();
    await user.click(screen.getByRole("button", { name: "Emitir licença" }));
    expect(screen.getByText("Formulário de emissão")).toBeInTheDocument();
  });

  it("reports an API error when the issuance queue cannot be loaded", async () => {
    listLicensesReadyForIssuanceMock.mockRejectedValue(
      new Error("Queue unavailable"),
    );
    render(
      <MemoryRouter>
        <LicenseIssuanceQueue />
      </MemoryRouter>,
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Queue unavailable",
    );
  });
});
