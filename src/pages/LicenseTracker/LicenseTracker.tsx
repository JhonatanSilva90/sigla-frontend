import { useEffect, useState } from "react";
import { Box, Button, Stack, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import {
  DataTable,
  LicenseStepper,
  type Column,
} from "@/shared/components";
import { listLicenses } from "@/shared/components/LicenseTable/api";
import type { License } from "@/shared/components/LicenseTable/types";
import { useAuth } from "@/shared/auth/auth-context";
import { canEditOriginalProtocol } from "@/shared/auth/roleUtils";
import styles from "./LicenseTracker.module.scss";

export function LicenseTracker() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [items, setItems] = useState<License[]>([]);

  useEffect(() => {
    let mounted = true;

    listLicenses().then((licenses) => {
      if (!mounted) return;
      setItems(
        licenses.filter(
          (license) =>
            license.protocolOwnerId === user?.id &&
            canEditOriginalProtocol(user, license.protocolOwnerId),
        ),
      );
    });

    return () => {
      mounted = false;
    };
  }, [user]);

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
      key: "validade",
      header: "Validade",
      render: (license) => license.validade || "-",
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
            onClick={() => navigate(`/licenses/${license.id}`)}
          >
            Ver
          </Button>
          {canEditOriginalProtocol(user, license.protocolOwnerId) && (
            <Button
              size="small"
              variant="outlined"
              onClick={() =>
                navigate(
                  `/technical-responsible/licenses/${license.id}/edit`,
                )
              }
            >
              Editar
            </Button>
          )}
        </Stack>
      ),
      align: "right",
      width: "25%",
    },
  ];

  return (
    <Box className={styles.container}>
      <Typography variant="h6">Acompanhamento de Licenças</Typography>
      <Box className={styles.tableWrap}>
        <DataTable columns={columns} data={items} rowKey={(r) => r.id} />
      </Box>
    </Box>
  );
}
