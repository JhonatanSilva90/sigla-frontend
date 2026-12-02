export type LicenseStatus =
  | "PROTOCOLADO"
  | "LICENCIADA"
  | "VENCIDA"
  | "EM_ANDAMENTO"
  | "NOTIFICACAO_PENDENCIAS"
  | "VISTORIA"
  | "A_VENCER";

export const STATUS_FILTERS: StatusFilter[] = [
  "TODOS",
  "PROTOCOLADO",
  "EM_ANDAMENTO",
  "NOTIFICACAO_PENDENCIAS",
  "VISTORIA",
  "LICENCIADA",
  "A_VENCER",
  "VENCIDA",
];

export const LICENSE_STATUS_LABEL: Record<LicenseStatus, string> = {
  PROTOCOLADO: "Protocolado",
  LICENCIADA: "Licenciada",
  VENCIDA: "Vencida",
  EM_ANDAMENTO: "Em andamento",
  NOTIFICACAO_PENDENCIAS: "Notificação de pendências",
  VISTORIA: "Realização de vistoria",
  A_VENCER: "A vencer",
};

export interface Tramitation {
  data: string;
  descricao: string;
  orgao: string;
  actorName?: string;
  createdAt?: string;
  statusAnterior?: LicenseStatus | null;
  statusNovo?: LicenseStatus | null;
}

export interface LicenseInspection {
  id: string;
  analystId: string;
  analystName: string;
  technicalOpinionId: string;
  inspectionDate: string;
  approved: boolean;
  observations: string;
  createdAt: string;
}

export interface DocumentFile {
  id: string;
  nome: string;
  tipo: string;
  url: string;
  dataUpload: string;
  originalName?: string;
}

export interface IssuedTitle {
  tipo: "NOTIFICACAO" | "AUTORIZACAO" | "PARECER_TECNICO" | "LICENCA" | "OUTRO";
  numeroControle: string;
  dataEmissao: string;
}

export interface IssuedLicense {
  numeroControle: string;
  dataEmissao: string;
  validade: string;
  nomeArquivo: string;
  emitidaPor: string;
}

export interface ProcessStep {
  nome: string;
  concluido: boolean;
  data?: string;
}

export interface TechnicalOpinionRecord {
  id?: string;
  licenseId?: string;
  analystId?: string;
  analystName?: string;
  technicalResponsibleId?: string;
  technicalResponsibleName?: string;
  requesterName: string;
  opinionDate: string;
  conclusion: "FAVORABLE" | "UNFAVORABLE" | "CONDITIONAL";
  justification: string;
  observations: string;
  createdAt?: string;
}

export interface TechnicalResponsibleForm {
  nome: string;
  cpf: string;
  rg: string;
  sexo: string;
  dataNascimento: string;
  naturalidade: string;
  nacionalidade: string;

  profissao: string;
  conselho: string;
  registroConselho: string;
  especializacoes: string;

  telefone: string;
  celular: string;
  email: string;

  endereco: string;
  numero: string;
  bairro: string;
  municipio: string;
  cep: string;
}

export interface License {
  id: string;
  analystId?: string;
  assignedAnalystName?: string;
  protocolOwnerId?: string;
  protocolOwnerName?: string;
  processo: string;
  empreendimento: string;
  tipoLicenca: string;
  status: LicenseStatus;
  validade: string;
  dataProtocolo?: string;
  archivedAt?: string | null;
  archivedById?: string | null;

  cliente: {
    nome: string;
    cpf: string;
    email: string;
    telefone: string;
  };

  responsavelTecnico: TechnicalResponsibleForm;

  tramitacoes: Tramitation[];

  documentos: DocumentFile[];

  observacoes: string;

  titulosEmitidos: IssuedTitle[];
  licencaEmitida?: IssuedLicense;

  andamentoProcesso: ProcessStep[];

  pareceresTecnicos?: TechnicalOpinionRecord[];
  vistorias?: LicenseInspection[];

  zipDocumentosUrl: string;
}

export type StatusFilter = LicenseStatus | "TODOS";
