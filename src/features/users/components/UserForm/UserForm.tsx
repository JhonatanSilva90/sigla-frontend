import {
  Box,
  Button,
  Typography,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from "@mui/material";
import { DateField, FormField } from "@/shared/components";
import styles from "./UserForm.module.scss";
import { useEffect, useState } from "react";
import { Role, ROLE_LABELS } from "@/shared/auth/roles";
import { allowedTargetsForCreator } from "@/shared/auth/roleUtils";
import { useCurrentUser } from "@/shared/auth/useCurrentUser";
import { useNavigate, useParams } from "react-router-dom";
import { createUser, getUserById, updateUser } from "@/pages/Users/api";

export function UserForm() {
  const { role: currentUserRole } = useCurrentUser();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const allowed = allowedTargetsForCreator(currentUserRole);

  const defaultTarget: Role | null = allowed.length > 0 ? allowed[0] : null;

  const [targetRole, setTargetRole] = useState<Role | null>(defaultTarget);

  useEffect(() => {
    setTargetRole(defaultTarget);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUserRole]);

  const [form, setForm] = useState({
    nome: "",
    email: "",
    cpf: "",
    formacao: "",
    numeroRegistro: "",
    dataValidadeCadastro: "",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!id) return;

    let mounted = true;
    getUserById(Number(id)).then((user) => {
      if (!mounted || !user) return;
      setForm({
        nome: user.nome,
        email: user.email,
        cpf: user.cpf,
        formacao: user.formacao ?? "",
        numeroRegistro: user.numeroRegistro ?? "",
        dataValidadeCadastro: user.dataValidadeCadastro ?? "",
      });
      if (user.role) setTargetRole(user.role);
    });

    return () => {
      mounted = false;
    };
  }, [id]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { id, value } = e.target;
    setForm((p) => ({ ...p, [id]: value }));
  }

  async function handleSubmit() {
    if (!targetRole) return;

    setLoading(true);
    try {
      if (id) {
        await updateUser(Number(id), { ...form, role: targetRole });
      } else {
        await createUser({ ...form, role: targetRole });
      }
      navigate(-1);
    } finally {
      setLoading(false);
    }
  }

  const isFormValid = !!form.nome && !!form.email;

  if (!targetRole) {
    return (
      <Box className={styles.container}>
        <Typography variant="h5">
          Você não tem permissão para criar usuários.
        </Typography>
      </Box>
    );
  }

  return (
    <Box className={styles.container}>
      <Typography variant="h4" className={styles.title}>
        {isEditing ? "Editar Usuário" : "Cadastro de Usuário"}
      </Typography>

      <Box className={styles.section}>
        <FormControl fullWidth>
          <InputLabel id="target-role-label">Tipo de usuário</InputLabel>
          <Select
            labelId="target-role-label"
            label="Tipo de usuário"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value as Role)}
          >
            {allowed.map((r) => (
              <MenuItem key={r} value={r}>
                {ROLE_LABELS[r]}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      <>
          <Box className={styles.section}>
            <FormField
              id="nome"
              label="Nome"
              value={form.nome}
              onChange={handleChange}
              labelColor="var(--grey-700)"
            />
            <FormField
              id="email"
              label="E-mail"
              value={form.email}
              onChange={handleChange}
              labelColor="var(--grey-700)"
            />
            <FormField
              id="cpf"
              label="CPF"
              value={form.cpf}
              onChange={handleChange}
              labelColor="var(--grey-700)"
            />
            <FormField
              id="formacao"
              label="Formação"
              value={form.formacao}
              onChange={handleChange}
              labelColor="var(--grey-700)"
            />
            <FormField
              id="numeroRegistro"
              label="Número de Registro"
              value={form.numeroRegistro}
              onChange={handleChange}
              labelColor="var(--grey-700)"
            />
            <DateField
              label="Validade do Cadastro"
              value={form.dataValidadeCadastro}
              onChange={(value) =>
                setForm((previous) => ({
                  ...previous,
                  dataValidadeCadastro: value,
                }))
              }
              labelColor="var(--grey-700)"
            />
          </Box>

          <Box className={styles.actions}>
            <Button variant="outlined" onClick={() => navigate(-1)} disabled={loading}>
              Cancelar
            </Button>
            <Button
              variant="contained"
              disabled={!isFormValid || loading}
              onClick={handleSubmit}
              size="large"
            >
              {loading ? "Salvando..." : "Salvar"}
            </Button>
          </Box>
        </>
    </Box>
  );
}
