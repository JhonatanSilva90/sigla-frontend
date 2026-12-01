import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Stack,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { DataTable } from "@/shared/components/DataTable/DataTable";
import type { Column } from "@/shared/components/DataTable/types";
import { LicenseStepper } from "@/shared/components/LicenseStepper/LicenseStepper";
import {
  getProtocolApiError,
  listMyProtocols,
} from "@/shared/components/LicenseTable/remoteApi";
import type { License } from "@/shared/components/LicenseTable/types";
import styles from "./LicenseTracker.module.scss";

export function LicenseTracker() {
  const navigate = useNavigate();
  const [items, setItems] = useState<License[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    listMyProtocols()
      .then((licenses) => {
        if (mounted) setItems(licenses);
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

  const columns: Column<License>[] = [
    {
      key: "processo",
      header: "Protocolo",
      render: (license) => license.processo,
      align: "left",
      width: "20%",
    },
    {
      key: "status",
      header: "Status",
      render: (license) => <LicenseStepper status={license.status} />,
      align: "left",
      width: "35%",
    },
    {
      key: "dataProtocolo",
      header: "Data do Protocolo",
      render: (license) => license.dataProtocolo || "-",
      align: "center",
      width: "20%",
    },
    {
      key: "actions",
      header: "Ações",
      render: (license) => (
        <Stack direction="row" spacing={1} justifyContent="flex-end">
          <Button
            size="small"
            onClick={() =>
              navigate(`/technical-responsible/licenses/${license.id}`)
            }
          >
            Ver
          </Button>
        </Stack>
      ),
      align: "right",
      width: "25%",
    },
  ];

  return (
    <Box className={styles.container}>
      <Typography variant="h6">Acompanhamento de Licenças</Typography>
      {error && <Alert severity="error">{error}</Alert>}
      <Box className={styles.tableWrap}>
        {loading ? (
          <Box display="flex" justifyContent="center" py={4}>
            <CircularProgress />
          </Box>
        ) : (
          <DataTable columns={columns} data={items} rowKey={(r) => r.id} />
        )}
      </Box>
    </Box>
  );
}
