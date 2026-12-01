import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Select,
  MenuItem,
  Button,
} from "@mui/material";
import { useEffect, useState } from "react";
import { USER_MOCK } from "../Users/mocks/user.mock";
import type { UserDTO } from "@/pages/Users/types";

import {
  assignAnalyst,
  listLicenses,
  updateLicenseStatus,
} from "@/shared/components/LicenseTable/api";
import type { License } from "@/shared/components/LicenseTable/types";
import styles from "./RegisteredLicenses.module.scss";

type LicenseWithAnalyst = License & {
  analystId?: number;
};

const analysts: UserDTO[] = USER_MOCK.filter((user) => user.role === "ANALYST");

export function RegisteredLicenses() {
  const [licenses, setLicenses] = useState<LicenseWithAnalyst[]>([]);

  useEffect(() => {
    let mounted = true;
    listLicenses().then((items) => mounted && setLicenses(items));
    return () => {
      mounted = false;
    };
  }, []);

  const protocolledLicenses = licenses.filter(
    (license) => license.status === "PROTOCOLADO",
  );

  const handleAssignAnalyst = async (licenseId: string, analystId: number) => {
    const updated = await assignAnalyst(licenseId, analystId);
    setLicenses((prev) =>
      prev.map((license) => (license.id === licenseId ? updated : license)),
    );
  };

  const handleSendToAnalysis = async (licenseId: string) => {
    const updated = await updateLicenseStatus(licenseId, "EM_ANDAMENTO");
    setLicenses((prev) =>
      prev.map((license) => (license.id === licenseId ? updated : license)),
    );
  };

  return (
    <Box className={styles.container}>
      <Box className={styles.header}>
        <Typography variant="h5" className={styles.title}>
          Licenças Protocoladas
        </Typography>

        <Typography variant="body2" className={styles.subtitle}>
          Selecione um analista e envie o processo para análise.
        </Typography>
      </Box>

      <Paper elevation={0} className={styles.paper}>
        {protocolledLicenses.length === 0 ? (
          <Typography variant="body2" className={styles.empty}>
            Nenhuma licença protocolada no momento.
          </Typography>
        ) : (
          <TableContainer className={styles.tableContainer}>
            <Table size="small" className={styles.table}>
              <TableHead className={styles.tableHead}>
                <TableRow>
                  <TableCell>Nº Processo</TableCell>
                  <TableCell>Cliente</TableCell>
                  <TableCell>Empreendimento</TableCell>
                  <TableCell>Tipo</TableCell>
                  <TableCell>Validade</TableCell>
                  <TableCell>Analista</TableCell>
                  <TableCell>Ação</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {protocolledLicenses.map((license) => (
                  <TableRow key={license.id} className={styles.row}>
                    <TableCell>{license.processo}</TableCell>
                    <TableCell>{license.cliente.nome}</TableCell>
                    <TableCell>{license.empreendimento}</TableCell>
                    <TableCell>{license.tipoLicenca}</TableCell>
                    <TableCell>{license.validade}</TableCell>

                    <TableCell>
                      <Select
                        size="small"
                        displayEmpty
                        value={license.analystId || ""}
                        onChange={(e) =>
                          handleAssignAnalyst(
                            license.id,
                            Number(e.target.value),
                          )
                        }
                        className={styles.select}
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
                      <Button
                        variant="contained"
                        size="small"
                        disabled={!license.analystId}
                        onClick={() => handleSendToAnalysis(license.id)}
                        className={styles.actionButton}
                      >
                        Enviar para Análise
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
