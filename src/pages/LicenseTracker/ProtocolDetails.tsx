import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import {
  downloadAssignedProtocolDocument,
  downloadQueuedProtocolDocument,
  downloadProtocolDocument,
  getAssignedProtocol,
  getQueuedProtocol,
  getMyProtocol,
  getProtocolApiError,
} from "@/shared/components/LicenseTable/remoteApi";
import {
  LICENSE_STATUS_LABEL,
  type DocumentFile,
  type License,
} from "@/shared/components/LicenseTable/types";
import { OPINION_CONCLUSION_LABELS } from "@/pages/TechnicalOpinion/types";

interface ProtocolDetailsProps {
  audience?: "owner" | "coordinator" | "analyst";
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

  useEffect(() => {
    let mounted = true;

    if (!id) {
      setError("Identificador do protocolo não informado.");
      setLoading(false);
      return;
    }

    (audience === "coordinator"
      ? getQueuedProtocol(id)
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
          : audience === "analyst"
            ? await downloadAssignedProtocolDocument(id, document.id)
            : await downloadProtocolDocument(id, document.id);
      const downloadUrl = URL.createObjectURL(file);
      const link = window.document.createElement("a");
      link.href = downloadUrl;
      link.download = document.originalName ?? document.nome;
      window.document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    } catch (cause: unknown) {
      setError(getProtocolApiError(cause));
    } finally {
      setDownloadingDocumentId("");
    }
  }

  const backPath =
    audience === "coordinator"
      ? "/coordinator/protocols"
      : audience === "analyst"
        ? "/analyst/licenses"
        : "/technical-responsible/tracker";
  const backLabel =
    audience === "coordinator"
      ? "Voltar à fila"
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
    </Stack>
  );
}
