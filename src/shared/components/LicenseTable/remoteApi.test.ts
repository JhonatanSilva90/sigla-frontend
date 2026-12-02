import { beforeEach, describe, expect, it, vi } from "vitest";

const { apiMock } = vi.hoisted(() => ({
  apiMock: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
  },
}));

vi.mock("@/services/api", () => ({ api: apiMock }));

import {
  createTechnicalOpinion,
  createProtocol,
  recordLicenseInspection,
  submitRequiredDocuments,
  downloadQueuedProtocolDocument,
  downloadAssignedProtocolDocument,
  downloadProtocolDocument,
  downloadIssuedLicense,
  downloadIssuanceQueueProtocolDocument,
  assignProtocolToAnalyst,
  archiveLicense,
  downloadVisibleProtocolDocument,
  getVisibleLicense,
  getQueuedProtocol,
  getAssignedProtocol,
  getLicenseReadyForIssuance,
  getMyProtocol,
  getProtocolApiError,
  issueLicense,
  listLicensesReadyForIssuance,
  listCoordinatorQueue,
  listAssignedProtocols,
  listVisibleLicenses,
  listMyProtocols,
  registerAdministrativeTramitation,
  restoreLicense,
  updateVisibleLicense,
} from "./remoteApi";

const protocolResponse = {
  id: "c345e4a4-a28c-4c46-9e55-bde14a3df457",
  processo: "SIGLA-2026-AB12CD34",
  activityId: "activity-1",
  empreendimento: "Atividade de teste",
  tipoLicenca: "Licença Prévia",
  status: "PROTOCOLADO" as const,
  dataProtocolo: "2026-12-01",
  descricao: "Descrição do protocolo",
  protocolOwnerId: "owner-1",
  protocolOwnerName: "Ana Teipal",
  protocolOwnerEmail: "ana@example.com",
  protocolOwnerCpf: "123.456.789-10",
  assignedAnalystId: null,
  assignedAnalystName: null,
  documentos: [
    {
      id: "document-1",
      categoryId: "category-1",
      nome: "Documento obrigatório",
      nomeArquivo: "arquivo.pdf",
      tipo: "application/pdf",
      dataUpload: "2026-12-01T12:00:00.000Z",
    },
  ],
};

describe("remote protocol API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("lists ready-to-issue licenses and maps coordinator document downloads", async () => {
    const ready = {
      ...protocolResponse,
      status: "VISTORIA" as const,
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
    };
    apiMock.get
      .mockResolvedValueOnce({ data: [ready] })
      .mockResolvedValueOnce({ data: ready });

    const listed = await listLicensesReadyForIssuance();
    const detailed = await getLicenseReadyForIssuance("license/id");

    expect(apiMock.get).toHaveBeenNthCalledWith(1, "/licenses/issuance-queue");
    expect(apiMock.get).toHaveBeenNthCalledWith(
      2,
      "/licenses/issuance-queue/license%2Fid",
    );
    expect(listed[0].documentos[0].url).toBe(
      `/licenses/issuance-queue/${protocolResponse.id}/documents/document-1`,
    );
    expect(detailed.status).toBe("VISTORIA");
  });

  it("persists issuance metadata and exposes the generated license to its owner", async () => {
    const issued = {
      ...protocolResponse,
      status: "LICENCIADA" as const,
      licencaEmitida: {
        numeroControle: "SIGLA-LIC-2026-ABCDEF012345",
        dataEmissao: "2026-12-10",
        validade: "2028-12-10",
        nomeArquivo: "licenca.pdf",
        emitidaPor: "Coordenador",
      },
    };
    apiMock.post.mockResolvedValueOnce({ data: issued });
    apiMock.get.mockResolvedValueOnce({ data: issued });
    const input = { dataEmissao: "2026-12-10", validade: "2028-12-10" };

    const emitted = await issueLicense(protocolResponse.id, input);
    const owned = await getMyProtocol(protocolResponse.id);

    expect(apiMock.post).toHaveBeenCalledWith(
      `/licenses/issuance-queue/${protocolResponse.id}/issuance`,
      input,
    );
    expect(emitted).toMatchObject({
      status: "LICENCIADA",
      validade: "2028-12-10",
      titulosEmitidos: [
        {
          tipo: "LICENCA",
          numeroControle: "SIGLA-LIC-2026-ABCDEF012345",
          dataEmissao: "2026-12-10",
        },
      ],
    });
    expect(
      emitted.andamentoProcesso[emitted.andamentoProcesso.length - 1],
    ).toMatchObject({
      nome: "Emissão da Licença",
      concluido: true,
      data: "2026-12-10",
    });
    expect(owned.licencaEmitida).toMatchObject({
      numeroControle: "SIGLA-LIC-2026-ABCDEF012345",
      nomeArquivo: "licenca.pdf",
    });
  });

  it("downloads generated licenses and issuance-queue documents as protected blobs", async () => {
    const pdf = new Blob(["pdf"]);
    apiMock.get
      .mockResolvedValueOnce({ data: pdf })
      .mockResolvedValueOnce({ data: pdf });

    await downloadIssuedLicense("license/id");
    await downloadIssuanceQueueProtocolDocument("license/id", "document/id");

    expect(apiMock.get).toHaveBeenNthCalledWith(
      1,
      "/licenses/mine/license%2Fid/issuance/document",
      { responseType: "blob" },
    );
    expect(apiMock.get).toHaveBeenNthCalledWith(
      2,
      "/licenses/issuance-queue/license%2Fid/documents/document%2Fid",
      { responseType: "blob" },
    );
  });

  it("sends protocol details and files as multipart data", async () => {
    apiMock.post.mockResolvedValue({ data: protocolResponse });
    const file = new File(["content"], "arquivo.pdf", {
      type: "application/pdf",
    });

    const result = await createProtocol({
      activityId: "activity-1",
      activityName: "Atividade de teste",
      licenseType: "Licença Prévia",
      protocolDate: "2026-12-01",
      description: "Descrição do protocolo",
      documents: [
        {
          categoryId: "category-1",
          name: "Documento obrigatório",
          file,
        },
      ],
    });

    expect(apiMock.post).toHaveBeenCalledWith(
      "/licenses",
      expect.any(FormData),
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    const formData = apiMock.post.mock.calls[0][1] as FormData;
    expect(JSON.parse(formData.get("metadata") as string)).toEqual({
      activityId: "activity-1",
      activityName: "Atividade de teste",
      licenseType: "Licença Prévia",
      protocolDate: "2026-12-01",
      description: "Descrição do protocolo",
      documents: [
        { categoryId: "category-1", name: "Documento obrigatório" },
      ],
    });
    expect(formData.getAll("documents")).toEqual([file]);
    expect(result.processo).toBe("SIGLA-2026-AB12CD34");
    expect(result.dataProtocolo).toBe("2026-12-01");
    expect(result.validade).toBe("");
    expect(result.protocolOwnerId).toBe("owner-1");
    expect(result.documentos[0]).toMatchObject({
      id: "document-1",
      originalName: "arquivo.pdf",
      url: `/licenses/mine/${protocolResponse.id}/documents/document-1`,
    });
  });

  it("lists and retrieves only the authenticated user's protocols", async () => {
    apiMock.get
      .mockResolvedValueOnce({ data: [protocolResponse] })
      .mockResolvedValueOnce({ data: protocolResponse });

    const listed = await listMyProtocols();
    const retrieved = await getMyProtocol("id/with/slashes");

    expect(apiMock.get).toHaveBeenNthCalledWith(1, "/licenses/mine");
    expect(apiMock.get).toHaveBeenNthCalledWith(
      2,
      "/licenses/mine/id%2Fwith%2Fslashes",
    );
    expect(listed).toHaveLength(1);
    expect(retrieved.id).toBe(protocolResponse.id);
  });

  it("uses the persisted general license API for administrative workflows", async () => {
    apiMock.get
      .mockResolvedValueOnce({ data: [protocolResponse] })
      .mockResolvedValueOnce({ data: protocolResponse });
    apiMock.patch.mockResolvedValueOnce({ data: protocolResponse });
    apiMock.post
      .mockResolvedValueOnce({ data: protocolResponse })
      .mockResolvedValueOnce({ data: protocolResponse })
      .mockResolvedValueOnce({ data: protocolResponse });
    apiMock.get.mockResolvedValueOnce({ data: new Blob(["document"]) });

    const listed = await listVisibleLicenses(true);
    const detailed = await getVisibleLicense("license/id");
    const updated = await updateVisibleLicense(protocolResponse.id, {
      empreendimento: "Empreendimento atualizado",
      descricao: "Dados revisados",
    });
    const tramitation = await registerAdministrativeTramitation(
      protocolResponse.id,
      {
        data: "2026-12-10",
        orgao: "Coordenação",
        descricao: "Documentação conferida.",
      },
    );
    await archiveLicense(protocolResponse.id);
    await restoreLicense(protocolResponse.id);
    const document = await downloadVisibleProtocolDocument(
      "license/id",
      "document/id",
    );

    expect(apiMock.get).toHaveBeenNthCalledWith(1, "/licenses", {
      params: { archived: true },
    });
    expect(apiMock.get).toHaveBeenNthCalledWith(
      2,
      "/licenses/license%2Fid",
    );
    expect(apiMock.patch).toHaveBeenCalledWith(
      `/licenses/${protocolResponse.id}`,
      {
        empreendimento: "Empreendimento atualizado",
        descricao: "Dados revisados",
      },
    );
    expect(apiMock.post).toHaveBeenNthCalledWith(
      1,
      `/licenses/${protocolResponse.id}/tramitations`,
      {
        data: "2026-12-10",
        orgao: "Coordenação",
        descricao: "Documentação conferida.",
      },
    );
    expect(apiMock.post).toHaveBeenNthCalledWith(
      2,
      `/licenses/${protocolResponse.id}/archive`,
    );
    expect(apiMock.post).toHaveBeenNthCalledWith(
      3,
      `/licenses/${protocolResponse.id}/restore`,
    );
    expect(apiMock.get).toHaveBeenLastCalledWith(
      "/licenses/license%2Fid/documents/document%2Fid",
      { responseType: "blob" },
    );
    expect(listed[0].documentos[0].url).toBe(
      `/licenses/${protocolResponse.id}/documents/document-1`,
    );
    expect(detailed.id).toBe(protocolResponse.id);
    expect(updated.id).toBe(protocolResponse.id);
    expect(tramitation.id).toBe(protocolResponse.id);
    expect(document).toBeInstanceOf(Blob);
  });

  it("lists and retrieves protocols in the coordinator triage queue", async () => {
    apiMock.get
      .mockResolvedValueOnce({ data: [protocolResponse] })
      .mockResolvedValueOnce({ data: protocolResponse });

    const listed = await listCoordinatorQueue();
    const retrieved = await getQueuedProtocol("id/with/slashes");

    expect(apiMock.get).toHaveBeenNthCalledWith(1, "/licenses/queue");
    expect(apiMock.get).toHaveBeenNthCalledWith(
      2,
      "/licenses/queue/id%2Fwith%2Fslashes",
    );
    expect(listed).toHaveLength(1);
    expect(retrieved.id).toBe(protocolResponse.id);
    expect(listed[0].documentos[0].url).toBe(
      `/licenses/queue/${protocolResponse.id}/documents/document-1`,
    );
  });

  it("lists and retrieves only protocols assigned to the authenticated analyst", async () => {
    const assignedProtocol = {
      ...protocolResponse,
      status: "EM_ANDAMENTO" as const,
      assignedAnalystId: "analyst-1",
      assignedAnalystName: "Analista",
    };
    apiMock.get
      .mockResolvedValueOnce({ data: [assignedProtocol] })
      .mockResolvedValueOnce({ data: assignedProtocol });

    const listed = await listAssignedProtocols();
    const retrieved = await getAssignedProtocol("id/with/slashes");

    expect(apiMock.get).toHaveBeenNthCalledWith(1, "/licenses/assigned");
    expect(apiMock.get).toHaveBeenNthCalledWith(
      2,
      "/licenses/assigned/id%2Fwith%2Fslashes",
    );
    expect(listed[0]).toMatchObject({
      status: "EM_ANDAMENTO",
      analystId: "analyst-1",
      assignedAnalystName: "Analista",
    });
    expect(listed[0].documentos[0].url).toBe(
      `/licenses/assigned/${protocolResponse.id}/documents/document-1`,
    );
    expect(retrieved.id).toBe(protocolResponse.id);
  });

  it("submits a technical opinion without accepting analyst identity from the client", async () => {
    const opinion = {
      id: "opinion-1",
      licenseId: protocolResponse.id,
      requesterName: "Requerente",
      opinionDate: "2026-12-10",
      conclusion: "FAVORABLE" as const,
      justification: "Atende aos requisitos.",
      observations: "",
    };
    const input = {
      requesterName: opinion.requesterName,
      opinionDate: opinion.opinionDate,
      conclusion: opinion.conclusion,
      justification: opinion.justification,
      observations: opinion.observations,
    };
    apiMock.post.mockResolvedValue({ data: opinion });

    await expect(
      createTechnicalOpinion("license/id", input),
    ).resolves.toMatchObject(opinion);

    expect(apiMock.post).toHaveBeenCalledWith(
      "/licenses/assigned/license%2Fid/opinions",
      input,
    );
  });

  it("maps persisted opinion and tramitation history into protocol details", async () => {
    apiMock.get.mockResolvedValue({
      data: {
        ...protocolResponse,
        status: "EM_ANDAMENTO",
        tramitacoes: [
          {
            data: "2026-12-10",
            descricao: "Parecer técnico registrado: Favorável.",
            orgao: "Análise Técnica",
            actorName: "Analista",
            createdAt: "2026-12-10T12:00:00.000Z",
          },
        ],
        pareceresTecnicos: [
          {
            id: "opinion-1",
            analystId: "analyst-1",
            analystName: "Analista",
            requesterName: "Requerente",
            opinionDate: "2026-12-10",
            conclusion: "FAVORABLE",
            justification: "Atende aos requisitos.",
            observations: "",
            createdAt: "2026-12-10T12:00:00.000Z",
          },
        ],
      },
    });

    const protocol = await getAssignedProtocol(protocolResponse.id);

    expect(protocol.tramitacoes[0]).toMatchObject({
      descricao: "Parecer técnico registrado: Favorável.",
      actorName: "Analista",
    });
    expect(protocol.pareceresTecnicos?.[0]).toMatchObject({
      id: "opinion-1",
      analystName: "Analista",
      conclusion: "FAVORABLE",
    });
  });

  it("submits complementary documents and inspection outcomes to protected routes", async () => {
    const file = new File(["complemento"], "complemento.pdf", {
      type: "application/pdf",
    });
    apiMock.post
      .mockResolvedValueOnce({ data: protocolResponse })
      .mockResolvedValueOnce({
        data: {
          id: "inspection-1",
          analystId: "analyst-1",
          analystName: "Analista",
          technicalOpinionId: "opinion-1",
          inspectionDate: "2026-12-10",
          approved: false,
          observations: "Ajustar acesso.",
          createdAt: "2026-12-10T12:00:00.000Z",
        },
      });

    await submitRequiredDocuments(protocolResponse.id, [
      { name: "complemento.pdf", file },
    ]);
    await recordLicenseInspection(protocolResponse.id, {
      inspectionDate: "2026-12-10",
      approved: false,
      observations: "Ajustar acesso.",
    });

    expect(apiMock.post).toHaveBeenNthCalledWith(
      1,
      `/licenses/mine/${protocolResponse.id}/required-documents`,
      expect.any(FormData),
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    const formData = apiMock.post.mock.calls[0][1] as FormData;
    expect(JSON.parse(formData.get("metadata") as string)).toEqual({
      documents: [
        { categoryId: "COMPLEMENTACAO", name: "complemento.pdf" },
      ],
    });
    expect(formData.getAll("documents")).toEqual([file]);
    expect(apiMock.post).toHaveBeenNthCalledWith(
      2,
      `/licenses/assigned/${protocolResponse.id}/inspections`,
      {
        inspectionDate: "2026-12-10",
        approved: false,
        observations: "Ajustar acesso.",
      },
    );
  });

  it("downloads a document as a blob using the protected endpoint", async () => {
    const document = new Blob(["document"]);
    apiMock.get.mockResolvedValue({ data: document });

    await expect(
      downloadProtocolDocument("license/id", "document/id"),
    ).resolves.toBe(document);
    expect(apiMock.get).toHaveBeenCalledWith(
      "/licenses/mine/license%2Fid/documents/document%2Fid",
      { responseType: "blob" },
    );
  });

  it("downloads a queued protocol document through the coordinator endpoint", async () => {
    const document = new Blob(["document"]);
    apiMock.get.mockResolvedValue({ data: document });

    await expect(
      downloadQueuedProtocolDocument("license/id", "document/id"),
    ).resolves.toBe(document);
    expect(apiMock.get).toHaveBeenCalledWith(
      "/licenses/queue/license%2Fid/documents/document%2Fid",
      { responseType: "blob" },
    );
  });

  it("downloads assigned protocol documents through the analyst endpoint", async () => {
    const document = new Blob(["document"]);
    apiMock.get.mockResolvedValue({ data: document });

    await expect(
      downloadAssignedProtocolDocument("license/id", "document/id"),
    ).resolves.toBe(document);
    expect(apiMock.get).toHaveBeenCalledWith(
      "/licenses/assigned/license%2Fid/documents/document%2Fid",
      { responseType: "blob" },
    );
  });

  it("assigns an analyst and advances the protocol through the queue endpoint", async () => {
    apiMock.patch.mockResolvedValue({
      data: {
        ...protocolResponse,
        assignedAnalystId: "analyst-1",
        assignedAnalystName: "Analista",
        status: "EM_ANDAMENTO",
      },
    });

    const updated = await assignProtocolToAnalyst(
      protocolResponse.id,
      "analyst-1",
    );

    expect(apiMock.patch).toHaveBeenCalledWith(
      `/licenses/queue/${protocolResponse.id}/assignment`,
      { analystId: "analyst-1" },
    );
    expect(updated).toMatchObject({
      analystId: "analyst-1",
      assignedAnalystName: "Analista",
      status: "EM_ANDAMENTO",
    });
  });

  it("extracts API messages and provides a fallback for unknown errors", () => {
    const apiError = Object.assign(new Error("Request failed"), {
      isAxiosError: true,
      response: { data: { error: "Protocol could not be saved" } },
    });

    expect(getProtocolApiError(apiError)).toBe("Protocol could not be saved");
    expect(getProtocolApiError("unknown")).toBe(
      "Não foi possível concluir a operação com o protocolo.",
    );
  });
});
