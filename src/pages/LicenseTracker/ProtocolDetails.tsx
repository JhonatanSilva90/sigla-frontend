import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import {
  downloadAssignedProtocolDocument,
  downloadIssuedLicense,
  downloadIssuanceQueueProtocolDocument,
  downloadQueuedProtocolDocument,
  downloadProtocolDocument,
  getAssignedProtocol,
  getLicenseReadyForIssuance,
  getQueuedProtocol,
  getMyProtocol,
  getProtocolApiError,
  issueLicense,
  recordLicenseInspection,
  submitRequiredDocuments,
} from "@/shared/components/LicenseTable/remoteApi";
import {
  LICENSE_STATUS_LABEL,
  type DocumentFile,
  type License,
} from "@/shared/components/LicenseTable/types";
import { OPINION_CONCLUSION_LABELS } from "@/pages/TechnicalOpinion/types";

interface ProtocolDetailsProps {
  audience?: "owner" | "coordinator" | "analyst" | "issuance";
}

function saveDownload(file: Blob, fileName: string) {
  const downloadUrl = URL.createObjectURL(file);
  const link = window.document.createElement("a");
  link.href = downloadUrl;
  link.download = fileName;
  window.document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
}

export function ProtocolDetails({
  audience = "owner",
}: ProtocolDetailsProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [protocol, setProtocol] = useState<License>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloadingDocumentId, setDownloadingDocumentId] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [requiredFiles, setRequiredFiles] = useState<File[]>([]);
  const [inspectionDate, setInspectionDate] = useState(
    () => new Date().toISOString().slice(0, 10),
  );
  const [inspectionObservations, setInspectionObservations] = useState("");
  const [issueDate, setIssueDate] = useState(
    () => new Date().toISOString().slice(0, 10),
  );
  const [validityDate, setValidityDate] = useState("");
  const [downloadingIssuedLicense, setDownloadingIssuedLicense] = useState(false);

  useEffect(() => {
    let mounted = true;

    if (!id) {
      setError("Identificador do protocolo não informado.");
      setLoading(false);
      return;
    }

    (audience === "coordinator"
      ? getQueuedProtocol(id)
      : audience === "issuance"
        ? getLicenseReadyForIssuance(id)
        : audience === "analyst"
          ? getAssignedProtocol(id)
          : getMyProtocol(id)
    )
      .then((result) => {
        if (mounted) setProtocol(result);
      })
      .catch((cause: unknown) => {
        if (mounted) setError(getProtocolApiError(cause));
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [audience, id]);

  async function handleDownload(document: DocumentFile) {
    if (!id) return;

    setDownloadingDocumentId(document.id);
    setError("");
    try {
      const file =
        audience === "coordinator"
          ? await downloadQueuedProtocolDocument(id, document.id)
          : audience === "issuance"
            ? await downloadIssuanceQueueProtocolDocument(id, document.id)
            : audience === "analyst"
              ? await downloadAssignedProtocolDocument(id, document.id)
              : await downloadProtocolDocument(id, document.id);
      saveDownload(file, document.originalName ?? document.nome);
    } catch (cause: unknown) {
      setError(getProtocolApiError(cause));
    } finally {
      setDownloadingDocumentId("");
    }
  }

  async function handleSubmitRequiredDocuments() {
    if (!id || requiredFiles.length === 0) return;

    setActionLoading(true);
    setError("");
    setActionSuccess("");
    try {
      const updated = await submitRequiredDocuments(
        id,
        requiredFiles.map((file) => ({ name: file.name, file })),
      );
      setProtocol(updated);
      setRequiredFiles([]);
      setActionSuccess("Documentos complementares enviados para análise.");
    } catch (cause: unknown) {
      setError(getProtocolApiError(cause));
    } finally {
      setActionLoading(false);
    }
  }

  async function handleSubmitInspection(approved: boolean) {
    if (!id) return;

    setActionLoading(true);
    setError("");
    setActionSuccess("");
    try {
      await recordLicenseInspection(id, {
        inspectionDate,
        approved,
        observations: inspectionObservations,
      });
      setProtocol(await getAssignedProtocol(id));
      setActionSuccess(
        approved
          ? "Vistoria aprovada. O processo está aguardando a emissão da licença."
          : "Vistoria reprovada. O processo retornou para pendências.",
      );
    } catch (cause: unknown) {
      setError(getProtocolApiError(cause));
    } finally {
      setActionLoading(false);
    }
  }

  async function handleIssueLicense() {
    if (!id || !validityDate) return;

    setActionLoading(true);
    setError("");
    setActionSuccess("");
    try {
      setProtocol(
        await issueLicense(id, {
          dataEmissao: issueDate,
          validade: validityDate,
        }),
      );
      setActionSuccess("Licença emitida e disponibilizada ao responsável técnico.");
    } catch (cause: unknown) {
      setError(getProtocolApiError(cause));
    } finally {
      setActionLoading(false);
    }
  }

  async function handleDownloadIssuedLicense() {
    if (!id || !protocol?.licencaEmitida) return;

    setDownloadingIssuedLicense(true);
    setError("");
    try {
      const file = await downloadIssuedLicense(id);
      saveDownload(file, protocol.licencaEmitida.nomeArquivo);
    } catch (cause: unknown) {
      setError(getProtocolApiError(cause));
    } finally {
      setDownloadingIssuedLicense(false);
    }
  }

  const latestOpinion = protocol?.pareceresTecnicos?.[0];
  const latestInspection = protocol?.vistorias?.find(
    (inspection) => inspection.technicalOpinionId === latestOpinion?.id,
  );

  const backPath =
    audience === "coordinator"
      ? "/coordinator/protocols"
      : audience === "issuance"
        ? "/coordinator/issuance"
        : audience === "analyst"
          ? "/analyst/licenses"
          : "/technical-responsible/tracker";
  const backLabel =
    audience === "coordinator"
      ? "Voltar à fila"
      : audience === "issuance"
        ? "Voltar à emissão"
        : audience === "analyst"
          ? "Voltar aos protocolos"
          : "Voltar ao acompanhamento";

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" py={4}>
        <CircularProgress />
      </Box>
    );
  }

  if (!protocol) {
    return (
      <Stack spacing={2}>
        {error && <Alert severity="error">{error}</Alert>}
        {actionSuccess && <Alert severity="success">{actionSuccess}</Alert>}
        <Button
          variant="outlined"
          onClick={() => navigate(backPath)}
        >
          {backLabel}
        </Button>
      </Stack>
    );
  }

  return (
    <Stack spacing={2}>
      {error && <Alert severity="error">{error}</Alert>}
      {actionSuccess && <Alert severity="success">{actionSuccess}</Alert>}
      <Button
        sx={{ alignSelf: "flex-start" }}
        onClick={() => navigate(backPath)}
      >
        {backLabel}
      </Button>
      <Typography variant="h5">Processo {protocol.processo}</Typography>
      <Paper sx={{ p: 3 }}>
        <Stack spacing={1}>
          <Typography>
            <strong>Atividade:</strong> {protocol.empreendimento}
          </Typography>
          <Typography>
            <strong>Tipo de licença:</strong> {protocol.tipoLicenca}
          </Typography>
          <Typography>
            <strong>Status:</strong> {LICENSE_STATUS_LABEL[protocol.status]}
          </Typography>
          <Typography>
            <strong>Data do protocolo:</strong> {protocol.dataProtocolo}
          </Typography>
          <Typography>
            <strong>Responsável técnico:</strong>{" "}
            {protocol.protocolOwnerName ?? protocol.responsavelTecnico.nome}
          </Typography>
          <Typography>
            <strong>Descrição:</strong> {protocol.observacoes || "-"}
          </Typography>
        </Stack>
      </Paper>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Documentos anexados
        </Typography>
        {protocol.documentos.length === 0 ? (
          <Typography>Nenhum documento anexado.</Typography>
        ) : (
          <Stack spacing={1}>
            {protocol.documentos.map((document) => (
              <Box
                key={document.id}
                display="flex"
                alignItems="center"
                justifyContent="space-between"
              >
                <Typography>{document.nome}</Typography>
                <Button
                  disabled={downloadingDocumentId === document.id}
                  onClick={() => void handleDownload(document)}
                >
                  {downloadingDocumentId === document.id
                    ? "Baixando..."
                    : "Baixar"}
                </Button>
              </Box>
            ))}
          </Stack>
        )}
      </Paper>
      {audience === "owner" &&
        protocol.status === "NOTIFICACAO_PENDENCIAS" && (
          <Paper sx={{ p: 3 }}>
            <Stack spacing={2}>
              <Typography variant="h6">
                Enviar documentos complementares
              </Typography>
              <Typography>
                Selecione os documentos solicitados para retomar a análise.
              </Typography>
              <input
                aria-label="Documentos complementares"
                type="file"
                multiple
                onChange={(event) =>
                  setRequiredFiles(Array.from(event.target.files ?? []))
                }
              />
              <Button
                variant="contained"
                disabled={actionLoading || requiredFiles.length === 0}
                onClick={() => void handleSubmitRequiredDocuments()}
              >
                {actionLoading ? "Enviando..." : "Enviar documentos"}
              </Button>
            </Stack>
          </Paper>
        )}
      {audience === "analyst" && protocol.status === "VISTORIA" && (
        <Paper sx={{ p: 3 }}>
          <Stack spacing={2}>
            <Typography variant="h6">Resultado da vistoria</Typography>
            {latestInspection?.approved ? (
              <Typography>
                Vistoria aprovada. O processo está aguardando a emissão da
                licença.
              </Typography>
            ) : (
              <>
                <TextField
                  label="Data da vistoria"
                  type="date"
                  value={inspectionDate}
                  onChange={(event) => setInspectionDate(event.target.value)}
                  InputLabelProps={{ shrink: true }}
                  size="small"
                />
                <TextField
                  label="Observações da vistoria"
                  value={inspectionObservations}
                  onChange={(event) =>
                    setInspectionObservations(event.target.value)
                  }
                  multiline
                  minRows={3}
                />
                <Box display="flex" gap={1} flexWrap="wrap">
                  <Button
                    variant="contained"
                    disabled={actionLoading || !inspectionDate}
                    onClick={() => void handleSubmitInspection(true)}
                  >
                    {actionLoading ? "Salvando..." : "Aprovar vistoria"}
                  </Button>
                  <Button
                    variant="outlined"
                    color="error"
                    disabled={actionLoading || !inspectionDate}
                    onClick={() => void handleSubmitInspection(false)}
                  >
                    Reprovar e solicitar complementos
                  </Button>
                </Box>
              </>
            )}
          </Stack>
        </Paper>
      )}
      {audience === "issuance" &&
        protocol.status === "VISTORIA" &&
        latestInspection?.approved && (
          <Paper sx={{ p: 3 }}>
            <Stack spacing={2}>
              <Typography variant="h6">Emitir licença</Typography>
              <Typography>
                A vistoria foi aprovada. Informe as datas de emissão e validade
                para gerar o documento da licença.
              </Typography>
              <TextField
                label="Data de emissão"
                type="date"
                value={issueDate}
                onChange={(event) => setIssueDate(event.target.value)}
                InputLabelProps={{ shrink: true }}
                size="small"
              />
              <TextField
                label="Válida até"
                type="date"
                value={validityDate}
                onChange={(event) => setValidityDate(event.target.value)}
                InputLabelProps={{ shrink: true }}
                size="small"
              />
              <Button
                variant="contained"
                disabled={
                  actionLoading ||
                  !issueDate ||
                  !validityDate ||
                  validityDate <= issueDate
                }
                onClick={() => void handleIssueLicense()}
              >
                {actionLoading ? "Emitindo..." : "Gerar e emitir licença"}
              </Button>
            </Stack>
          </Paper>
        )}
      {protocol.licencaEmitida && (
        <Paper sx={{ p: 3 }}>
          <Stack spacing={1}>
            <Typography variant="h6">Licença emitida</Typography>
            <Typography>
              <strong>Número:</strong> {protocol.licencaEmitida.numeroControle}
            </Typography>
            <Typography>
              <strong>Data de emissão:</strong>{" "}
              {protocol.licencaEmitida.dataEmissao}
            </Typography>
            <Typography>
              <strong>Válida até:</strong> {protocol.licencaEmitida.validade}
            </Typography>
            {audience === "owner" && (
              <Button
                variant="contained"
                disabled={downloadingIssuedLicense}
                onClick={() => void handleDownloadIssuedLicense()}
                sx={{ alignSelf: "flex-start" }}
              >
                {downloadingIssuedLicense ? "Baixando..." : "Baixar licença PDF"}
              </Button>
            )}
          </Stack>
        </Paper>
      )}
      {protocol.tramitacoes.length > 0 && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Histórico de tramitações
          </Typography>
          <Stack spacing={2}>
            {protocol.tramitacoes.map((tramitation, index) => (
              <Box
                key={`${tramitation.createdAt ?? tramitation.data}-${index}`}
              >
                <Typography>
                  <strong>{tramitation.data}</strong> — {tramitation.orgao}
                </Typography>
                {tramitation.statusAnterior &&
                  tramitation.statusNovo &&
                  tramitation.statusAnterior !== tramitation.statusNovo && (
                    <Typography variant="body2" color="text.secondary">
                      Status:{" "}
                      {LICENSE_STATUS_LABEL[tramitation.statusAnterior]} →{" "}
                      {LICENSE_STATUS_LABEL[tramitation.statusNovo]}
                    </Typography>
                  )}
                <Typography>{tramitation.descricao}</Typography>
                {tramitation.actorName && (
                  <Typography variant="body2" color="text.secondary">
                    Registrado por: {tramitation.actorName}
                  </Typography>
                )}
              </Box>
            ))}
          </Stack>
        </Paper>
      )}
      {protocol.pareceresTecnicos &&
        protocol.pareceresTecnicos.length > 0 && (
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Pareceres técnicos
            </Typography>
            <Stack spacing={2}>
              {protocol.pareceresTecnicos.map((opinion, index) => (
                <Box key={opinion.id ?? `${opinion.opinionDate}-${index}`}>
                  <Typography>
                    <strong>{opinion.opinionDate}</strong> —{" "}
                    {OPINION_CONCLUSION_LABELS[opinion.conclusion]}
                  </Typography>
                  <Typography>Requerente: {opinion.requesterName}</Typography>
                  <Typography>Justificativa: {opinion.justification}</Typography>
                  {opinion.observations && (
                    <Typography>Observações: {opinion.observations}</Typography>
                  )}
                  {opinion.analystName && (
                    <Typography variant="body2" color="text.secondary">
                      Analista: {opinion.analystName}
                    </Typography>
                  )}
                </Box>
              ))}
            </Stack>
          </Paper>
        )}
      {protocol.vistorias && protocol.vistorias.length > 0 && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Histórico de vistorias
          </Typography>
          <Stack spacing={2}>
            {protocol.vistorias.map((inspection) => (
              <Box key={inspection.id}>
                <Typography>
                  <strong>{inspection.inspectionDate}</strong> —{" "}
                  {inspection.approved ? "Aprovada" : "Reprovada"}
                </Typography>
                {inspection.observations && (
                  <Typography>{inspection.observations}</Typography>
                )}
                <Typography variant="body2" color="text.secondary">
                  Registrada por: {inspection.analystName}
                </Typography>
              </Box>
            ))}
          </Stack>
        </Paper>
      )}
    </Stack>
  );
}
