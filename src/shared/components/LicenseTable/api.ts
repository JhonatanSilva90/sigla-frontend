import { LICENSES_MOCK } from "./mocks/licenses.mock";
import type {
  License,
  LicenseStatus,
  TechnicalOpinionRecord,
  DocumentFile,
  ProcessStep,
} from "./types";

const STORAGE_KEY = "sigla_mock_licenses";

function getInitialLicenses(): License[] {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return LICENSES_MOCK.map((license) => structuredClone(license));

  try {
    const storedLicenses = JSON.parse(stored) as License[];
    const migrated = storedLicenses.map((license) => {
      if (license.protocolOwnerId !== undefined) return license;
      if (license.id === "1" || license.id === "2") {
        return {
          ...license,
          protocolOwnerId: "mock-technical-responsible-3",
          protocolOwnerName: "Fernanda Gomes",
        };
      }
      return license;
    });

    localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
    return migrated;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return LICENSES_MOCK.map((license) => structuredClone(license));
  }
}

let licenses = getInitialLicenses();

function saveLicenses() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(licenses));
}

export async function listLicenses(): Promise<License[]> {
  await new Promise((resolve) => setTimeout(resolve, 120));
  return licenses.map((license) => structuredClone(license));
}

export async function getLicenseById(id: string): Promise<License | undefined> {
  await new Promise((resolve) => setTimeout(resolve, 100));
  const license = licenses.find((item) => item.id === id);
  return license ? structuredClone(license) : undefined;
}

export async function createLicense(
  license: Omit<License, "id">,
): Promise<License> {
  await new Promise((resolve) => setTimeout(resolve, 200));
  const nextId = String(
    licenses.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1,
  );
  const created = { ...license, id: nextId };
  licenses = [...licenses, created];
  saveLicenses();
  return structuredClone(created);
}

export async function updateLicense(
  id: string,
  changes: Partial<License>,
): Promise<License> {
  await new Promise((resolve) => setTimeout(resolve, 200));
  let updated: License | undefined;

  licenses = licenses.map((license) => {
    if (license.id !== id) return license;
    updated = { ...license, ...changes, id };
    return updated;
  });

  if (!updated) throw new Error("Licença não encontrada.");
  saveLicenses();
  return structuredClone(updated);
}

export async function deleteLicense(id: string): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 200));
  licenses = licenses.filter((license) => license.id !== id);
  saveLicenses();
}

function buildAndamento(status: LicenseStatus): ProcessStep[] {
  const protocol = { nome: "Protocolo", concluido: true };

  switch (status) {
    case "PROTOCOLADO":
      return [
        protocol,
        { nome: "Análise Técnica", concluido: false },
        { nome: "Notificação de Pendências", concluido: false },
        { nome: "Realização de Vistoria", concluido: false },
        { nome: "Emissão da Licença", concluido: false },
      ];
    case "EM_ANDAMENTO":
      return [
        protocol,
        { nome: "Análise Técnica", concluido: true },
        { nome: "Notificação de Pendências", concluido: false },
        { nome: "Realização de Vistoria", concluido: false },
        { nome: "Emissão da Licença", concluido: false },
      ];
    case "NOTIFICACAO_PENDENCIAS":
      return [
        protocol,
        { nome: "Análise Técnica", concluido: true },
        { nome: "Notificação de Pendências", concluido: true },
        { nome: "Realização de Vistoria", concluido: false },
        { nome: "Emissão da Licença", concluido: false },
      ];
    case "VISTORIA":
    case "A_VENCER":
      return [
        protocol,
        { nome: "Análise Técnica", concluido: true },
        { nome: "Notificação de Pendências", concluido: true },
        { nome: "Realização de Vistoria", concluido: true },
        { nome: "Emissão da Licença", concluido: false },
      ];
    case "LICENCIADA":
    case "VENCIDA":
      return [
        protocol,
        { nome: "Análise Técnica", concluido: true },
        { nome: "Notificação de Pendências", concluido: true },
        { nome: "Realização de Vistoria", concluido: true },
        { nome: "Emissão da Licença", concluido: true },
      ];
  }
}

export async function registerTramitation(
  id: string,
  status: LicenseStatus,
  descricao: string,
  orgao: string,
  data: string,
): Promise<License> {
  await new Promise((resolve) => setTimeout(resolve, 250));
  const current = licenses.find((license) => license.id === id);
  if (!current) throw new Error("Licença não encontrada.");

  return updateLicense(id, {
    status,
    andamentoProcesso: buildAndamento(status),
    tramitacoes: [
      ...current.tramitacoes,
      { data, descricao, orgao },
    ],
  });
}

export async function addLicenseDocuments(
  id: string,
  documents: DocumentFile[],
): Promise<License> {
  await new Promise((resolve) => setTimeout(resolve, 200));
  const current = licenses.find((license) => license.id === id);
  if (!current) throw new Error("Licença não encontrada.");

  return updateLicense(id, {
    documentos: [...current.documentos, ...documents],
  });
}

export async function updateLicenseStatus(
  id: string,
  status: LicenseStatus,
): Promise<License> {
  return updateLicense(id, { status });
}

export async function registerTechnicalOpinion(
  id: string,
  opinion: TechnicalOpinionRecord,
): Promise<License> {
  await new Promise((resolve) => setTimeout(resolve, 300));

  const current = licenses.find((license) => license.id === id);
  if (!current) throw new Error("Licença não encontrada.");

  const conclusionLabel = {
    FAVORABLE: "Favorável",
    UNFAVORABLE: "Desfavorável",
    CONDITIONAL: "Condicionado",
  }[opinion.conclusion];

  return updateLicense(id, {
    pareceresTecnicos: [...(current.pareceresTecnicos ?? []), opinion],
    tramitacoes: [
      ...current.tramitacoes,
      {
        data: opinion.opinionDate,
        descricao: `Parecer técnico registrado: ${conclusionLabel}. ${opinion.justification}`,
        orgao: "Análise Técnica",
      },
    ],
    titulosEmitidos: [
      ...current.titulosEmitidos,
      {
        tipo: "PARECER_TECNICO",
        numeroControle: `PT-${current.processo}-${Date.now()}`,
        dataEmissao: opinion.opinionDate,
      },
    ],
    observacoes: opinion.observations || current.observacoes,
  });
}

export async function assignAnalyst(
  id: string,
  analystId: string,
): Promise<License> {
  return updateLicense(id, { analystId });
}
