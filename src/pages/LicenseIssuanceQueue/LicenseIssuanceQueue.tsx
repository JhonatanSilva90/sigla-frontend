import { Alert, Box, Button, Paper, Stack, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getProtocolApiError,
  listLicensesReadyForIssuance,
} from "@/shared/components/LicenseTable/remoteApi";
import type { License } from "@/shared/components/LicenseTable/types";

export function LicenseIssuanceQueue() {
  const [licenses, setLicenses] = useState<License[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    listLicensesReadyForIssuance()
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
        <Typography variant="h5">Emissão de licenças</Typography>
        <Typography variant="body2" color="text.secondary">
          Processos com vistoria aprovada aguardando emissão.
        </Typography>
      </Box>
      {error && <Alert severity="error">{error}</Alert>}
      {loading ? (
        <Typography>Carregando processos...</Typography>
      ) : error ? null : licenses.length === 0 ? (
        <Alert severity="info">
          Nenhum processo está aguardando emissão de licença.
        </Alert>
      ) : (
        licenses.map((license) => (
          <Paper key={license.id} variant="outlined" sx={{ p: 2 }}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1}
              alignItems={{ sm: "center" }}
              justifyContent="space-between"
            >
              <Box>
                <Typography fontWeight={600}>{license.processo}</Typography>
                <Typography variant="body2">
                  {license.empreendimento} — {license.tipoLicenca}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Responsável técnico: {license.protocolOwnerName ?? "—"}
                </Typography>
              </Box>
              <Button
                variant="contained"
                onClick={() =>
                  navigate(
                    `/coordinator/issuance/${encodeURIComponent(license.id)}`,
                  )
                }
              >
                Emitir licença
              </Button>
            </Stack>
          </Paper>
        ))
      )}
    </Stack>
  );
}
