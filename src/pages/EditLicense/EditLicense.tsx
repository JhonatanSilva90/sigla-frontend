import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Typography,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { DateField, FormField } from "@/shared/components";
import {
  getLicenseById,
  updateLicense,
} from "@/shared/components/LicenseTable/api";
import {
  LICENSE_STATUS_LABEL,
  STATUS_FILTERS,
  type License,
  type LicenseStatus,
} from "@/shared/components/LicenseTable/types";
import styles from "./EditLicense.module.scss";

export function EditLicense() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [license, setLicense] = useState<License | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    if (!id) {
      setLoading(false);
      setError("Licença não informada.");
      return;
    }

    getLicenseById(id).then((item) => {
      if (!mounted) return;
      if (!item) {
        setError("Licença não encontrada.");
      } else {
        setLicense(item);
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
    };
  }, [id]);

  function updateField<K extends keyof License>(field: K, value: License[K]) {
    setLicense((current) =>
      current ? { ...current, [field]: value } : current,
    );
  }

  async function handleSubmit() {
    if (!license) return;

    setSaving(true);
    setError("");

    try {
      await updateLicense(license.id, {
        processo: license.processo,
        empreendimento: license.empreendimento,
        tipoLicenca: license.tipoLicenca,
        status: license.status,
        validade: license.validade,
        observacoes: license.observacoes,
        cliente: license.cliente,
      });
      navigate(`/licenses/${license.id}`);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Não foi possível salvar a licença.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <Box className={styles.loading}>
        <CircularProgress size={24} />
      </Box>
    );
  }

  if (!license) {
    return (
      <Box className={styles.container}>
        <Alert severity="error">{error || "Licença não encontrada."}</Alert>
      </Box>
    );
  }

  const statusOptions = STATUS_FILTERS.filter(
    (status): status is LicenseStatus => status !== "TODOS",
  );

  return (
    <Box component="form" className={styles.container} onSubmit={(event) => {
      event.preventDefault();
      void handleSubmit();
    }}>
      <Typography variant="h6">Editar Licença</Typography>

      {error && <Alert severity="error">{error}</Alert>}

      <Box className={styles.fieldsGrid}>
        <FormField
          id="processo"
          label="Número do Processo *"
          value={license.processo}
          onChange={(event) => updateField("processo", event.target.value)}
        />
        <FormField
          id="empreendimento"
          label="Empreendimento *"
          value={license.empreendimento}
          onChange={(event) => updateField("empreendimento", event.target.value)}
        />
        <FormField
          id="tipoLicenca"
          label="Tipo de Licença *"
          value={license.tipoLicenca}
          onChange={(event) => updateField("tipoLicenca", event.target.value)}
        />

        <FormControl variant="outlined" size="small">
          <InputLabel id="license-status-label">Status</InputLabel>
          <Select
            labelId="license-status-label"
            label="Status"
            value={license.status}
            onChange={(event) =>
              updateField("status", event.target.value as LicenseStatus)
            }
          >
            {statusOptions.map((status) => (
              <MenuItem key={status} value={status}>
                {LICENSE_STATUS_LABEL[status]}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <DateField
          label="Data de Validade"
          value={license.validade}
          onChange={(value) => updateField("validade", value)}
          labelColor="var(--grey-700)"
        />
      </Box>

      <Box className={styles.fullWidth}>
        <FormField
          id="observacoes"
          label="Observações"
          value={license.observacoes}
          onChange={(event) => updateField("observacoes", event.target.value)}
          labelColor="var(--grey-700)"
          multiline
          minRows={4}
          maxRows={8}
        />
      </Box>

      <Box className={styles.actions}>
        <Button
          variant="outlined"
          type="button"
          onClick={() => navigate(`/licenses/${license.id}`)}
          disabled={saving}
        >
          Cancelar
        </Button>
        <Button
          variant="contained"
          type="submit"
          disabled={
            saving ||
            !license.processo.trim() ||
            !license.empreendimento.trim() ||
            !license.tipoLicenca.trim()
          }
        >
          {saving ? "Salvando..." : "Salvar alterações"}
        </Button>
      </Box>
    </Box>
  );
}
