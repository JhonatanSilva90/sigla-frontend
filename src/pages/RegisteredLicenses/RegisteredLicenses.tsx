import {
  Alert,
  Box,
  Button,
  CircularProgress,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getUserApiError, listUsers } from "@/pages/Users/api";
import type { UserDTO } from "@/pages/Users/types";
import {
  assignProtocolToAnalyst,
  getProtocolApiError,
  listCoordinatorQueue,
} from "@/shared/components/LicenseTable/remoteApi";
import type { License } from "@/shared/components/LicenseTable/types";
import styles from "./RegisteredLicenses.module.scss";

export function RegisteredLicenses() {
  const [licenses, setLicenses] = useState<License[]>([]);
  const [analysts, setAnalysts] = useState<UserDTO[]>([]);
  const [selectedAnalysts, setSelectedAnalysts] = useState<
    Record<string, string>
  >({});
  const [queueLoading, setQueueLoading] = useState(true);
  const [analystsLoading, setAnalystsLoading] = useState(true);
  const [queueError, setQueueError] = useState("");
  const [analystsError, setAnalystsError] = useState("");
  const [assignmentError, setAssignmentError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [assigningLicenseId, setAssigningLicenseId] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;

    listCoordinatorQueue()
      .then((items) => {
        if (mounted) setLicenses(items);
      })
      .catch((cause: unknown) => {
        if (mounted) setQueueError(getProtocolApiError(cause));
      })
      .finally(() => {
        if (mounted) setQueueLoading(false);
      });

    listUsers()
      .then((users) => {
        if (mounted) {
          setAnalysts(
            users.filter(
              (user) => user.role === "ANALYST" && user.active === true,
            ),
          );
        }
      })
      .catch((cause: unknown) => {
        if (mounted) setAnalystsError(getUserApiError(cause));
      })
      .finally(() => {
        if (mounted) setAnalystsLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  async function handleAssignAnalyst(license: License) {
    const analystId = selectedAnalysts[license.id];
    if (!analystId) return;

    setAssigningLicenseId(license.id);
    setAssignmentError("");
    setSuccessMessage("");
    try {
      const updated = await assignProtocolToAnalyst(license.id, analystId);
      if (updated.status !== "EM_ANDAMENTO" || updated.analystId !== analystId) {
        throw new Error("A atribuição do analista não foi confirmada pela API.");
      }

      setLicenses((current) =>
        current.filter((item) => item.id !== license.id),
      );
      setSelectedAnalysts((current) => {
        const next = { ...current };
        delete next[license.id];
        return next;
      });
      const analystName =
        updated.assignedAnalystName ??
        analysts.find((analyst) => analyst.id === analystId)?.nome ??
        "analista";
      setSuccessMessage(
        `Processo ${updated.processo} enviado para análise para ${analystName}.`,
      );
    } catch (cause: unknown) {
      setAssignmentError(getProtocolApiError(cause));
    } finally {
      setAssigningLicenseId("");
    }
  }

  return (
    <Box className={styles.container}>
      <Box className={styles.header}>
        <Typography variant="h5" className={styles.title}>
          Fila de protocolos
        </Typography>
        <Typography variant="body2" className={styles.subtitle}>
          Protocolos aguardando triagem do Coordenador.
        </Typography>
      </Box>

      {queueError && <Alert severity="error">{queueError}</Alert>}
      {analystsError && <Alert severity="error">{analystsError}</Alert>}
      {assignmentError && <Alert severity="error">{assignmentError}</Alert>}
      {successMessage && <Alert severity="success">{successMessage}</Alert>}
      {!analystsLoading && !analystsError && analysts.length === 0 && (
        <Alert severity="info">
          Não há analistas ativos disponíveis para atribuição.
        </Alert>
      )}

      <Paper elevation={0} className={styles.paper}>
        {queueLoading ? (
          <Box display="flex" justifyContent="center" py={4}>
            <CircularProgress aria-label="Carregando protocolos" />
          </Box>
        ) : queueError ? null : licenses.length === 0 ? (
          <Typography variant="body2" className={styles.empty}>
            Nenhum protocolo aguardando triagem no momento.
          </Typography>
        ) : (
          <TableContainer className={styles.tableContainer}>
            <Table size="small" className={styles.table}>
              <TableHead className={styles.tableHead}>
                <TableRow>
                  <TableCell>Nº Processo</TableCell>
                  <TableCell>Responsável técnico</TableCell>
                  <TableCell>Empreendimento</TableCell>
                  <TableCell>Tipo de licença</TableCell>
                  <TableCell>Data do protocolo</TableCell>
                  <TableCell>Analista</TableCell>
                  <TableCell>Ação</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {licenses.map((license) => (
                  <TableRow key={license.id} className={styles.row}>
                    <TableCell>{license.processo}</TableCell>
                    <TableCell>
                      {license.protocolOwnerName ?? license.responsavelTecnico.nome}
                    </TableCell>
                    <TableCell>{license.empreendimento}</TableCell>
                    <TableCell>{license.tipoLicenca}</TableCell>
                    <TableCell>{license.dataProtocolo ?? "-"}</TableCell>
                    <TableCell>
                      <Select
                        size="small"
                        displayEmpty
                        value={selectedAnalysts[license.id] ?? ""}
                        disabled={
                          analystsLoading ||
                          Boolean(analystsError) ||
                          analysts.length === 0 ||
                          Boolean(assigningLicenseId)
                        }
                        onChange={(event) => {
                          setSelectedAnalysts((current) => ({
                            ...current,
                            [license.id]: String(event.target.value),
                          }));
                          setAssignmentError("");
                          setSuccessMessage("");
                        }}
                        inputProps={{
                          "aria-label": `Selecionar analista para ${license.processo}`,
                        }}
                      >
                        <MenuItem value="">
                          <em>Selecionar</em>
                        </MenuItem>
                        {analysts.map((analyst) => (
                          <MenuItem key={analyst.id} value={analyst.id}>
                            {analyst.nome}
                          </MenuItem>
                        ))}
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Box display="flex" gap={1}>
                        <Button
                          variant="contained"
                          size="small"
                          disabled={
                            !selectedAnalysts[license.id] ||
                            analystsLoading ||
                            Boolean(analystsError) ||
                            Boolean(assigningLicenseId)
                          }
                          onClick={() => void handleAssignAnalyst(license)}
                        >
                          {assigningLicenseId === license.id
                            ? "Enviando..."
                            : "Enviar para análise"}
                        </Button>
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={() =>
                            navigate(
                              `/coordinator/protocols/${encodeURIComponent(license.id)}`,
                            )
                          }
                        >
                          Ver
                        </Button>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>
    </Box>
  );
}
