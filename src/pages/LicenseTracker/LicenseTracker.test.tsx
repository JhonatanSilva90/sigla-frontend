import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { License } from "@/shared/components/LicenseTable/types";
import { LicenseTracker } from "./LicenseTracker";

const {
  archiveLicenseMock,
  listMyProtocolsMock,
  listVisibleLicensesMock,
  restoreLicenseMock,
} = vi.hoisted(() => ({
  archiveLicenseMock: vi.fn(),
  listMyProtocolsMock: vi.fn(),
  listVisibleLicensesMock: vi.fn(),
  restoreLicenseMock: vi.fn(),
}));

vi.mock("@/shared/components/LicenseTable/remoteApi", () => ({
  archiveLicense: archiveLicenseMock,
  getProtocolApiError: (error: unknown) =>
    error instanceof Error ? error.message : "Request failed",
  listMyProtocols: listMyProtocolsMock,
  listVisibleLicenses: listVisibleLicensesMock,
  restoreLicense: restoreLicenseMock,
}));

const license: License = {
  id: "license-1",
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

describe("LicenseTracker archive controls", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    listMyProtocolsMock.mockResolvedValue([license]);
    listVisibleLicensesMock.mockResolvedValue([
      { ...license, archivedAt: "2026-12-10T12:00:00.000Z" },
    ]);
    restoreLicenseMock.mockResolvedValue(license);
    archiveLicenseMock.mockResolvedValue({
      ...license,
      archivedAt: "2026-12-10T12:00:00.000Z",
    });
  });

  it("loads the owner's archived protocols and restores one", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <LicenseTracker />
      </MemoryRouter>,
    );

    expect(await screen.findByText(license.processo)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Arquivar licença" }));
    expect(archiveLicenseMock).toHaveBeenCalledWith(license.id);

    await user.click(screen.getByRole("button", { name: "Ver arquivadas" }));

    expect(await screen.findByRole("button", { name: "Restaurar licença" }))
      .toBeInTheDocument();
    expect(listVisibleLicensesMock).toHaveBeenCalledWith(true);

    await user.click(screen.getByRole("button", { name: "Restaurar licença" }));
    expect(restoreLicenseMock).toHaveBeenCalledWith(license.id);
  });
});
