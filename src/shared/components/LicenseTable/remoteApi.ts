import axios from "axios";
import { api } from "@/services/api";
import type { License, LicenseInspection, IssuedLicense } from "./types";

interface ProtocolDocumentResponse {
  id: string;
  categoryId: string;
  nome: string;
  nomeArquivo: string;
  tipo: string;
  dataUpload: string;
}

interface ProtocolResponse {
  id: string;
  processo: string;
  activityId: string;
  empreendimento: string;
  tipoLicenca: string;
  status: License["status"];
  dataProtocolo: string;
  descricao: string;
  protocolOwnerId: string;
  protocolOwnerName: string;
  protocolOwnerEmail?: string;
  protocolOwnerCpf?: string | null;
  archivedAt?: string | null;
  archivedById?: string | null;
  assignedAnalystId?: string | null;
  assignedAnalystName?: string | null;
  documentos: ProtocolDocumentResponse[];
  pareceresTecnicos?: License["pareceresTecnicos"];
  tramitacoes?: License["tramitacoes"];
  vistorias?: License["vistorias"];
  licencaEmitida?: IssuedLicense | null;
}

export interface ProtocolDocumentInput {
  categoryId: string;
  name: string;
  file: File;
}

export interface CreateProtocolInput {
  activityId: string;
  activityName: string;
  licenseType: string;
  protocolDate: string;
  description: string;
  documents: ProtocolDocumentInput[];
}

export interface RequiredDocumentInput {
  name: string;
  file: File;
}

export interface CreateTechnicalOpinionInput {
  requesterName: string;
  opinionDate: string;
  conclusion: NonNullable<License["pareceresTecnicos"]>[number]["conclusion"];
  justification: string;
  observations: string;
}

function toLicense(
  protocol: ProtocolResponse,
  scope: "mine" | "queue" | "assigned" | "issuance" | "general" = "mine",
): License {
  const issuedLicense = protocol.licencaEmitida ?? undefined;
  return {
    id: protocol.id,
    processo: protocol.processo,
    empreendimento: protocol.empreendimento,
    tipoLicenca: protocol.tipoLicenca,
    status: protocol.status,
    validade: issuedLicense?.validade ?? "",
    dataProtocolo: protocol.dataProtocolo,
    protocolOwnerId: protocol.protocolOwnerId,
    protocolOwnerName: protocol.protocolOwnerName,
    archivedAt: protocol.archivedAt ?? null,
    archivedById: protocol.archivedById ?? null,
    analystId: protocol.assignedAnalystId ?? undefined,
    assignedAnalystName: protocol.assignedAnalystName ?? undefined,
    cliente: {
      nome: "Cliente não informado",
      cpf: "",
      email: "",
      telefone: "",
    },
    responsavelTecnico: {
      nome: protocol.protocolOwnerName,
      cpf: protocol.protocolOwnerCpf ?? "",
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
      email: protocol.protocolOwnerEmail ?? "",
      endereco: "",
      numero: "",
      bairro: "",
      municipio: "",
      cep: "",
    },
    tramitacoes: protocol.tramitacoes ?? [
      {
        data: protocol.dataProtocolo,
        descricao: protocol.descricao || "Protocolo criado",
        orgao: "Órgão Ambiental",
      },
    ],
    documentos: protocol.documentos.map((document) => ({
      id: document.id,
      nome: document.nome,
      tipo: document.tipo,
      url:
        scope === "general"
          ? `/licenses/${encodeURIComponent(protocol.id)}/documents/${encodeURIComponent(document.id)}`
          : `/licenses/${scope === "issuance" ? "issuance-queue" : scope}/${encodeURIComponent(protocol.id)}/documents/${encodeURIComponent(document.id)}`,
      dataUpload: document.dataUpload,
      originalName: document.nomeArquivo,
    })),
    observacoes: protocol.descricao,
    titulosEmitidos: issuedLicense
      ? [
          {
            tipo: "LICENCA",
            numeroControle: issuedLicense.numeroControle,
            dataEmissao: issuedLicense.dataEmissao,
          },
        ]
      : [],
    licencaEmitida: issuedLicense,
    pareceresTecnicos: protocol.pareceresTecnicos ?? [],
    vistorias: protocol.vistorias ?? [],
    andamentoProcesso: [
      { nome: "Protocolo", concluido: true, data: protocol.dataProtocolo },
      { nome: "Análise Técnica", concluido: false },
      { nome: "Notificação de Pendências", concluido: false },
      { nome: "Realização de Vistoria", concluido: false },
      {
        nome: "Emissão da Licença",
        concluido: Boolean(issuedLicense),
        data: issuedLicense?.dataEmissao,
      },
    ],
    zipDocumentosUrl: "",
  };
}

export function getProtocolApiError(error: unknown): string {
  if (axios.isAxiosError<{ error?: string; message?: string }>(error)) {
    return (
      error.response?.data?.error ??
      error.response?.data?.message ??
      error.message ??
      "Não foi possível concluir a operação com o protocolo."
    );
  }

  return error instanceof Error
    ? error.message
    : "Não foi possível concluir a operação com o protocolo.";
}

export async function createProtocol(
  input: CreateProtocolInput,
): Promise<License> {
  const formData = new FormData();
  formData.append(
    "metadata",
    JSON.stringify({
      activityId: input.activityId,
      activityName: input.activityName,
      licenseType: input.licenseType,
      protocolDate: input.protocolDate,
      description: input.description,
      documents: input.documents.map(({ categoryId, name }) => ({
        categoryId,
        name,
      })),
    }),
  );
  input.documents.forEach(({ file }) => formData.append("documents", file));

  const response = await api.post<ProtocolResponse>("/licenses", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return toLicense(response.data);
}

export async function listMyProtocols(): Promise<License[]> {
  const response = await api.get<ProtocolResponse[]>("/licenses/mine");
  return response.data.map((protocol) => toLicense(protocol));
}

export async function listVisibleLicenses(
  archived = false,
): Promise<License[]> {
  const response = await api.get<ProtocolResponse[]>("/licenses", {
    params: { archived },
  });
  return response.data.map((protocol) => toLicense(protocol, "general"));
}

export async function getVisibleLicense(id: string): Promise<License> {
  const response = await api.get<ProtocolResponse>(
    `/licenses/${encodeURIComponent(id)}`,
  );
  return toLicense(response.data, "general");
}

export async function updateVisibleLicense(
  id: string,
  input: {
    empreendimento?: string;
    tipoLicenca?: string;
    descricao?: string;
    validade?: string;
  },
): Promise<License> {
  const response = await api.patch<ProtocolResponse>(
    `/licenses/${encodeURIComponent(id)}`,
    input,
  );
  return toLicense(response.data, "general");
}

export async function registerAdministrativeTramitation(
  id: string,
  input: { data: string; orgao: string; descricao: string },
): Promise<License> {
  const response = await api.post<ProtocolResponse>(
    `/licenses/${encodeURIComponent(id)}/tramitations`,
    input,
  );
  return toLicense(response.data, "general");
}

export async function archiveLicense(id: string): Promise<License> {
  const response = await api.post<ProtocolResponse>(
    `/licenses/${encodeURIComponent(id)}/archive`,
  );
  return toLicense(response.data, "general");
}

export async function restoreLicense(id: string): Promise<License> {
  const response = await api.post<ProtocolResponse>(
    `/licenses/${encodeURIComponent(id)}/restore`,
  );
  return toLicense(response.data, "general");
}

export async function listCoordinatorQueue(): Promise<License[]> {
  const response = await api.get<ProtocolResponse[]>("/licenses/queue");
  return response.data.map((protocol) => toLicense(protocol, "queue"));
}

export async function listAssignedProtocols(): Promise<License[]> {
  const response = await api.get<ProtocolResponse[]>("/licenses/assigned");
  return response.data.map((protocol) => toLicense(protocol, "assigned"));
}

export async function getMyProtocol(id: string): Promise<License> {
  const response = await api.get<ProtocolResponse>(
    `/licenses/mine/${encodeURIComponent(id)}`,
  );
  return toLicense(response.data);
}

export async function getQueuedProtocol(id: string): Promise<License> {
  const response = await api.get<ProtocolResponse>(
    `/licenses/queue/${encodeURIComponent(id)}`,
  );
  return toLicense(response.data, "queue");
}

export async function listLicensesReadyForIssuance(): Promise<License[]> {
  const response = await api.get<ProtocolResponse[]>("/licenses/issuance-queue");
  return response.data.map((protocol) => toLicense(protocol, "issuance"));
}

export async function getLicenseReadyForIssuance(
  id: string,
): Promise<License> {
  const response = await api.get<ProtocolResponse>(
    `/licenses/issuance-queue/${encodeURIComponent(id)}`,
  );
  return toLicense(response.data, "issuance");
}

export async function issueLicense(
  id: string,
  input: { dataEmissao: string; validade: string },
): Promise<License> {
  const response = await api.post<ProtocolResponse>(
    `/licenses/issuance-queue/${encodeURIComponent(id)}/issuance`,
    input,
  );
  return toLicense(response.data, "issuance");
}

export async function getAssignedProtocol(id: string): Promise<License> {
  const response = await api.get<ProtocolResponse>(
    `/licenses/assigned/${encodeURIComponent(id)}`,
  );
  return toLicense(response.data, "assigned");
}

export async function createTechnicalOpinion(
  licenseId: string,
  input: CreateTechnicalOpinionInput,
): Promise<NonNullable<License["pareceresTecnicos"]>[number]> {
  const response = await api.post<
    NonNullable<License["pareceresTecnicos"]>[number]
  >(
    `/licenses/assigned/${encodeURIComponent(licenseId)}/opinions`,
    input,
  );
  return response.data;
}

export async function submitRequiredDocuments(
  licenseId: string,
  documents: RequiredDocumentInput[],
): Promise<License> {
  const formData = new FormData();
  formData.append(
    "metadata",
    JSON.stringify({
      documents: documents.map(({ name }) => ({
        categoryId: "COMPLEMENTACAO",
        name,
      })),
    }),
  );
  documents.forEach(({ file }) => formData.append("documents", file));

  const response = await api.post<ProtocolResponse>(
    `/licenses/mine/${encodeURIComponent(licenseId)}/required-documents`,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } },
  );
  return toLicense(response.data);
}

export async function recordLicenseInspection(
  licenseId: string,
  input: {
    inspectionDate: string;
    approved: boolean;
    observations: string;
  },
): Promise<LicenseInspection> {
  const response = await api.post<LicenseInspection>(
    `/licenses/assigned/${encodeURIComponent(licenseId)}/inspections`,
    input,
  );
  return response.data;
}

export async function assignProtocolToAnalyst(
  licenseId: string,
  analystId: string,
): Promise<License> {
  const response = await api.patch<ProtocolResponse>(
    `/licenses/queue/${encodeURIComponent(licenseId)}/assignment`,
    { analystId },
  );
  return toLicense(response.data, "queue");
}

export async function downloadProtocolDocument(
  licenseId: string,
  documentId: string,
): Promise<Blob> {
  const response = await api.get<Blob>(
    `/licenses/mine/${encodeURIComponent(licenseId)}/documents/${encodeURIComponent(documentId)}`,
    { responseType: "blob" },
  );
  return response.data;
}

export async function downloadVisibleProtocolDocument(
  licenseId: string,
  documentId: string,
): Promise<Blob> {
  const response = await api.get<Blob>(
    `/licenses/${encodeURIComponent(licenseId)}/documents/${encodeURIComponent(documentId)}`,
    { responseType: "blob" },
  );
  return response.data;
}

export async function downloadQueuedProtocolDocument(
  licenseId: string,
  documentId: string,
): Promise<Blob> {
  const response = await api.get<Blob>(
    `/licenses/queue/${encodeURIComponent(licenseId)}/documents/${encodeURIComponent(documentId)}`,
    { responseType: "blob" },
  );
  return response.data;
}

export async function downloadAssignedProtocolDocument(
  licenseId: string,
  documentId: string,
): Promise<Blob> {
  const response = await api.get<Blob>(
    `/licenses/assigned/${encodeURIComponent(licenseId)}/documents/${encodeURIComponent(documentId)}`,
    { responseType: "blob" },
  );
  return response.data;
}

export async function downloadIssuanceQueueProtocolDocument(
  licenseId: string,
  documentId: string,
): Promise<Blob> {
  const response = await api.get<Blob>(
    `/licenses/issuance-queue/${encodeURIComponent(licenseId)}/documents/${encodeURIComponent(documentId)}`,
    { responseType: "blob" },
  );
  return response.data;
}

export async function downloadIssuedLicense(licenseId: string): Promise<Blob> {
  const response = await api.get<Blob>(
    `/licenses/mine/${encodeURIComponent(licenseId)}/issuance/document`,
    { responseType: "blob" },
  );
  return response.data;
}
