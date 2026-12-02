import { Alert, Box, Button, IconButton, Typography } from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import ArchiveOutlinedIcon from "@mui/icons-material/ArchiveOutlined";
import UnarchiveOutlinedIcon from "@mui/icons-material/UnarchiveOutlined";
import { useNavigate } from "react-router-dom";
import { DataTable, type Column } from "../DataTable/";
import { TablePagination } from "../TablePagination/";
import styles from "./LicenseTable.module.scss";
import { useLicenseTable } from "./hooks";
import type { LicenseStatus, StatusFilter } from "./types";
import { STATUS_FILTERS } from "./types";
import { LICENSE_STATUS_LABEL } from "./types";
import { useAuth } from "@/shared/auth/auth-context";
import {
  canEditAdministrativeData,
  canEditOriginalProtocol,
} from "@/shared/auth/roleUtils";

function getStatusLabel(status: LicenseStatus | "TODOS") {
  return status === "TODOS" ? "Todos" : LICENSE_STATUS_LABEL[status];
}

export function LicenseTable() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const {
    data,
    setStatus,
    archivedView,
    setArchivedView,
    page,
    setPage,
    totalPages,
    status,
    updateArchivedState,
    updatingArchiveId,
    error,
    loading,
  } = useLicenseTable();

  const columns: Column<(typeof data)[number]>[] = [
    {
      key: "processo",
      header: "Processo",
      render: (row) => (
        <Button
          className={styles.processLink}
          onClick={() => navigate(`/licenses/${row.id}`)}
        >
          {row.processo}
        </Button>
      ),
    },
    {
      key: "empreendimento",
      header: "Empreendimento",
      render: (row) => row.empreendimento,
    },
    {
      key: "tipoLicenca",
      header: "Tipo de Licença",
      render: (row) => row.tipoLicenca,
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <span className={`${styles.status} ${styles[row.status]}`}>
          {LICENSE_STATUS_LABEL[row.status]}
        </span>
      ),
    },
    {
      key: "validade",
      header: "Data de Validade",
      render: (row) => row.validade,
    },
    {
      key: "actions",
      header: "Ações",
      align: "center",
      render: (row) => {
        const canEdit =
          !archivedView &&
          (canEditAdministrativeData(user) ||
            (row.status === "PROTOCOLADO" &&
              canEditOriginalProtocol(user, row.protocolOwnerId)));
        const canArchive =
          canEditAdministrativeData(user) ||
          canEditOriginalProtocol(user, row.protocolOwnerId);

        return (
          <>
            {canEdit && (
              <IconButton
                size="small"
                aria-label="Editar licença"
                onClick={() =>
                  navigate(
                    canEditAdministrativeData(user)
                      ? `/coordinator/licenses/${row.id}/edit`
                      : `/technical-responsible/licenses/${row.id}/edit`,
                  )
                }
              >
                <EditOutlinedIcon fontSize="small" />
              </IconButton>
            )}
            {canArchive && (
              <IconButton
                size="small"
                aria-label={archivedView ? "Restaurar licença" : "Arquivar licença"}
                onClick={() => void updateArchivedState(row.id)}
                disabled={updatingArchiveId === row.id}
              >
                {archivedView ? (
                  <UnarchiveOutlinedIcon fontSize="small" />
                ) : (
                  <ArchiveOutlinedIcon fontSize="small" />
                )}
              </IconButton>
            )}
          </>
        );
      },
    },
  ];

  return (
    <Box className={styles.container}>
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Typography variant="h6">Acompanhamento de Licenças</Typography>
        <Box display="flex" gap={1}>
          <Button
            variant="outlined"
            onClick={() => setArchivedView(!archivedView)}
          >
            {archivedView ? "Ver licenças ativas" : "Ver arquivadas"}
          </Button>
          {user?.role === "TECHNICAL_RESPONSIBLE" && (
            <Button
              variant="contained"
              onClick={() => navigate("/technical-responsible/protocol")}
            >
              Nova Licença
            </Button>
          )}
        </Box>
      </Box>
      {error && <Alert severity="error">{error}</Alert>}
      <Box className={styles.table}>
        {/* Filtros */}
        <Box className={styles.filters}>
          {STATUS_FILTERS.map((item: StatusFilter) => {
            const isActive = status === item;
            return (
              <Button
                key={item}
                size="small"
                variant={isActive ? "contained" : "outlined"}
                onClick={() => setStatus(item)}
                className={isActive ? styles.filterActive : styles.filter}
              >
                {getStatusLabel(item)}
              </Button>
            );
          })}
        </Box>

        {/* Tabela */}
        {loading ? (
          <Typography role="status">Carregando licenças...</Typography>
        ) : (
          <DataTable columns={columns} data={data} rowKey={(row) => row.id} />
        )}

        {/* Paginação */}
        {totalPages > 1 && (
          <TablePagination
            page={page}
            totalPages={totalPages}
            onChange={setPage}
            align="flex-end"
          />
        )}
      </Box>
    </Box>
  );
}
