import { Box, Typography } from "@mui/material";
import { LicenseTable } from "@/shared/components/LicenseTable/LicenseTable";

/**
 * Página que exibe licenças em processo de análise (status EM_ANDAMENTO).
 * Notificação é zerada automaticamente quando o usuário acessa esta rota (RoleLayout).
 */
export function LicensesInAnalysis() {
  return (
    <Box p={3}>
      <Typography variant="h6" mb={2}>
        Licenças em Análise
      </Typography>
      <LicenseTable />
    </Box>
  );
}
