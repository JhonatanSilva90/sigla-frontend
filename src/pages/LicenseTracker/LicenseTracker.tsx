import { useEffect, useState } from "react";
import ArchiveOutlinedIcon from "@mui/icons-material/ArchiveOutlined";
import UnarchiveOutlinedIcon from "@mui/icons-material/UnarchiveOutlined";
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
  archiveLicense,
  getProtocolApiError,
  listVisibleLicenses,
  listMyProtocols,
  restoreLicense,
} from "@/shared/components/LicenseTable/remoteApi";
import type { License } from "@/shared/components/LicenseTable/types";
import styles from "./LicenseTracker.module.scss";

export function LicenseTracker() {
  const navigate = useNavigate();
  const [items, setItems] = useState<License[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [archivedView, setArchivedView] = useState(false);
  const [updatingArchiveId, setUpdatingArchiveId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    (archivedView ? listVisibleLicenses(true) : listMyProtocols())
      .then((licenses) => {
        if (mounted) setItems(licenses);
      })
      .catch((cause: unknown) => {
        if (mounted) {
          setItems([]);
          setError(getProtocolApiError(cause));
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [archivedView]);

  async function handleArchiveToggle(license: License) {
    setError("");
    setUpdatingArchiveId(license.id);
    try {
      if (archivedView) {
        await restoreLicense(license.id);
      } else {
        await archiveLicense(license.id);
      }
      setItems((current) =>
        current.filter((item) => item.id !== license.id),
      );
    } catch (cause: unknown) {
      setError(getProtocolApiError(cause));
    } finally {
      setUpdatingArchiveId(null);
    }
  }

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
              navigate(
                license.archivedAt
                  ? `/licenses/${license.id}`
                  : `/technical-responsible/licenses/${license.id}`,
              )
            }
          >
            Ver
          </Button>
          <Button
            size="small"
            aria-label={archivedView ? "Restaurar licença" : "Arquivar licença"}
            onClick={() => void handleArchiveToggle(license)}
            disabled={updatingArchiveId === license.id}
          >
            {archivedView ? (
              <UnarchiveOutlinedIcon fontSize="small" />
            ) : (
              <ArchiveOutlinedIcon fontSize="small" />
            )}
          </Button>
        </Stack>
      ),
      align: "right",
      width: "25%",
    },
  ];

  return (
    <Box className={styles.container}>
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Typography variant="h6">Acompanhamento de Licenças</Typography>
        <Button
          variant="outlined"
          onClick={() => {
            setItems([]);
            setLoading(true);
            setError("");
            setArchivedView(!archivedView);
          }}
        >
          {archivedView ? "Ver licenças ativas" : "Ver arquivadas"}
        </Button>
      </Box>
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
