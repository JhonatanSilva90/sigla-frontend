import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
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
import {
  getProtocolApiError,
  listCoordinatorQueue,
} from "@/shared/components/LicenseTable/remoteApi";
import type { License } from "@/shared/components/LicenseTable/types";
import styles from "./RegisteredLicenses.module.scss";

export function RegisteredLicenses() {
  const [licenses, setLicenses] = useState<License[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    listCoordinatorQueue()
      .then((items) => {
        if (mounted) setLicenses(items);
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
  }, []);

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

      {error && <Alert severity="error">{error}</Alert>}

      <Paper elevation={0} className={styles.paper}>
        {loading ? (
          <Box display="flex" justifyContent="center" py={4}>
            <CircularProgress aria-label="Carregando protocolos" />
          </Box>
        ) : error ? null : licenses.length === 0 ? (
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
                      <Button
                        variant="outlined"
                        size="small"
                        onClick={() =>
                          navigate(`/coordinator/protocols/${encodeURIComponent(license.id)}`)
                        }
                      >
                        Ver
                      </Button>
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
