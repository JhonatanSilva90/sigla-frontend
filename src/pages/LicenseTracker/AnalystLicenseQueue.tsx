import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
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
  listAssignedProtocols,
} from "@/shared/components/LicenseTable/remoteApi";
import {
  LICENSE_STATUS_LABEL,
  type License,
} from "@/shared/components/LicenseTable/types";

export function AnalystLicenseQueue() {
  const [licenses, setLicenses] = useState<License[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    listAssignedProtocols()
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
    <Stack spacing={2}>
      <Box>
        <Typography variant="h5">Protocolos atribuídos a mim</Typography>
        <Typography variant="body2" color="text.secondary">
          Processos encaminhados para sua análise técnica.
        </Typography>
      </Box>

      {error && <Alert severity="error">{error}</Alert>}

      <Paper elevation={0} sx={{ p: 2 }}>
        {loading ? (
          <Box display="flex" justifyContent="center" py={4}>
            <CircularProgress aria-label="Carregando protocolos atribuídos" />
          </Box>
        ) : error ? null : licenses.length === 0 ? (
          <Typography color="text.secondary">
            Nenhum protocolo foi atribuído a você.
          </Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Processo</TableCell>
                  <TableCell>Responsável técnico</TableCell>
                  <TableCell>Empreendimento</TableCell>
                  <TableCell>Tipo de licença</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Data do protocolo</TableCell>
                  <TableCell>Ação</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {licenses.map((license) => (
                  <TableRow key={license.id}>
                    <TableCell>{license.processo}</TableCell>
                    <TableCell>
                      {license.protocolOwnerName ?? license.responsavelTecnico.nome}
                    </TableCell>
                    <TableCell>{license.empreendimento}</TableCell>
                    <TableCell>{license.tipoLicenca}</TableCell>
                    <TableCell>{LICENSE_STATUS_LABEL[license.status]}</TableCell>
                    <TableCell>{license.dataProtocolo ?? "-"}</TableCell>
                    <TableCell>
                      <Button
                        size="small"
                        onClick={() =>
                          navigate(
                            `/analyst/licenses/${encodeURIComponent(license.id)}`,
                          )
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
    </Stack>
  );
}
