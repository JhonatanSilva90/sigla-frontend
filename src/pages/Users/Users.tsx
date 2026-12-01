import { useState, type FC } from "react";
import { useNavigate } from "react-router-dom";
import {
  Stack,
  Typography,
  Button,
  Paper,
  TextField,
  IconButton,
  Box,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Alert,
  CircularProgress,
} from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { DataTable } from "@/shared/components/DataTable/DataTable";
import type { Column } from "@/shared/components/DataTable/types";
import { TablePagination } from "@/shared/components/TablePagination/TablePagination";
import { ROLE_LABELS } from "@/shared/auth/roles";
import type { UserDTO } from "./types";
import styles from "./Users.module.scss";
import { useUsers } from "./hooks/useUsers";
import { canCreateUsers, canManageUsers } from "@/shared/auth/roleUtils";
import { useCurrentUser } from "@/shared/auth/useCurrentUser";

export const Users: FC = () => {
  const navigate = useNavigate();
  const { role } = useCurrentUser();
  const canCreate = canCreateUsers(role);
  const canManage = canManageUsers(role);
  const [userToDelete, setUserToDelete] = useState<UserDTO | null>(null);

  function handleAdd() {
    navigate("/users/new");
  }

  const {
    users,
    totalPages,
    page,
    loading,
    error,
    nomeFilter,
    cpfFilter,
    emailFilter,
    setNomeFilter,
    setCpfFilter,
    setEmailFilter,
    setPage,
    removeUser,
  } = useUsers();

  async function handleConfirmDelete() {
    if (!userToDelete) return;
    if (await removeUser(userToDelete.id)) setUserToDelete(null);
  }

  const userColumns: Column<UserDTO>[] = [
    {
      key: "tipo",
      header: "Tipo de Usuário",
      render: (row) => (row.role ? ROLE_LABELS[row.role] : "-"),
    },
    { key: "nome", header: "Nome", render: (row) => row.nome },
    { key: "cpf", header: "CPF", render: (row) => row.cpf },
    { key: "email", header: "Email", render: (row) => row.email },
    { key: "formacao", header: "Formação", render: (row) => row.formacao },
    {
      key: "numeroRegistro",
      header: "Número Registro",
      render: (row) => row.numeroRegistro,
    },
    {
      key: "dataValidadeCadastro",
      header: "Validade do Cadastro",
      render: (row) => row.dataValidadeCadastro ?? "-",
    },
    ...(canManage
      ? [
          {
            key: "actions",
            header: "Ações",
            align: "center" as const,
            render: (row: UserDTO) => (
              <Stack direction="row" spacing={0.5} justifyContent="center">
                <IconButton
                  size="small"
                  aria-label="Editar usuário"
                  onClick={() => navigate(`/users/${row.id}/edit`)}
                >
                  <EditOutlinedIcon fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  aria-label="Excluir usuário"
                  color="error"
                  onClick={() => setUserToDelete(row)}
                >
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
              </Stack>
            ),
          },
        ]
      : []),
  ];

  return (
    <Box className={styles.container}>
      {/* Header */}
      <Stack direction="row" justifyContent="space-between" mb={3}>
        <Typography variant="h6">Gestão de Usuários</Typography>
        {canCreate && (
          <Button variant="contained" onClick={handleAdd}>
            + Adicionar Usuário
          </Button>
        )}
      </Stack>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {/* Filtros */}
      <Paper className={styles.filters}>
        <TextField
          size="small"
          placeholder="Buscar por nome..."
          value={nomeFilter}
          onChange={(e) => setNomeFilter(e.target.value)}
        />
        <TextField
          size="small"
          placeholder="Buscar por CPF..."
          value={cpfFilter}
          onChange={(e) => setCpfFilter(e.target.value)}
        />
        <TextField
          size="small"
          placeholder="Buscar por Email..."
          value={emailFilter}
          onChange={(e) => setEmailFilter(e.target.value)}
        />
      </Paper>

      {/* Tabela */}
      {loading ? (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress />
        </Box>
      ) : (
        <DataTable columns={userColumns} data={users} rowKey={(row) => row.id} />
      )}

      {/* Paginação */}
      <TablePagination
        page={page}
        totalPages={totalPages}
        onChange={setPage}
        align="flex-end"
      />

      <Dialog open={Boolean(userToDelete)} onClose={() => setUserToDelete(null)}>
        <DialogTitle>Excluir usuário?</DialogTitle>
        <DialogContent>
          {userToDelete?.nome} será excluído do sistema.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUserToDelete(null)}>Cancelar</Button>
          <Button color="error" variant="contained" onClick={handleConfirmDelete}>
            Excluir
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
