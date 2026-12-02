import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Typography,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { DateField, FormField } from "@/shared/components";
import {
  getProtocolApiError,
  getVisibleLicense,
  updateVisibleLicense,
} from "@/shared/components/LicenseTable/remoteApi";
import {
  type License,
} from "@/shared/components/LicenseTable/types";
import styles from "./EditLicense.module.scss";
import { useAuth } from "@/shared/auth/auth-context";
import {
  canEditAdministrativeData,
  canEditOriginalProtocol,
} from "@/shared/auth/roleUtils";

export function EditLicense() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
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

    getVisibleLicense(id)
      .then((item) => {
        if (!mounted) return;
        setLicense(item);
        setLoading(false);
      })
      .catch((requestError: unknown) => {
        if (!mounted) return;
        setError(getProtocolApiError(requestError));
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

  const isCoordinator = canEditAdministrativeData(user);
  const isTechnicalOwner = canEditOriginalProtocol(
    user,
    license?.protocolOwnerId,
  );
  const canEdit =
    Boolean(license) &&
    !license?.archivedAt &&
    (isCoordinator ||
      (isTechnicalOwner && license?.status === "PROTOCOLADO"));

  async function handleSubmit() {
    if (!license) return;

    setSaving(true);
    setError("");

    try {
      await updateVisibleLicense(
        license.id,
        isCoordinator
          ? {
              empreendimento: license.empreendimento,
              tipoLicenca: license.tipoLicenca,
              descricao: license.observacoes,
              ...(license.licencaEmitida
                ? { validade: license.validade }
                : {}),
            }
          : {
              empreendimento: license.empreendimento,
              tipoLicenca: license.tipoLicenca,
              descricao: license.observacoes,
            },
      );
      navigate(
        isCoordinator
          ? `/coordinator/licenses`
          : `/technical-responsible/tracker`,
      );
    } catch (submitError) {
      setError(
        getProtocolApiError(submitError),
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

  if (!canEdit) {
    return (
      <Box className={styles.container}>
        <Alert severity="error">
          Você não tem permissão para editar esta licença.
        </Alert>
        <Box className={styles.actions}>
          <Button variant="outlined" onClick={() => navigate(`/licenses/${license.id}`)}>
            Voltar aos detalhes
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Box component="form" className={styles.container} onSubmit={(event) => {
      event.preventDefault();
      void handleSubmit();
    }}>
      <Typography variant="h6">
        {isCoordinator ? "Editar dados administrativos" : "Editar protocolo"}
      </Typography>

      {error && <Alert severity="error">{error}</Alert>}
      {license.archivedAt && (
        <Alert severity="warning">Processos arquivados não podem ser editados.</Alert>
      )}
      {isCoordinator && (
        <Alert severity="info">
          O status do processo é atualizado pelo fluxo de análise, vistoria e emissão.
        </Alert>
      )}

      <Box className={styles.fieldsGrid}>
        <FormField
          id="processo"
          label="Número do Processo"
          value={license.processo}
          disabled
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

        {isCoordinator && license.licencaEmitida && (
            <DateField
          label="Data de Validade"
          value={license.validade}
          onChange={(value) => updateField("validade", value)}
              labelColor="var(--grey-700)"
            />
        )}
      </Box>

      <Box className={styles.fullWidth}>
        <FormField
          id="observacoes"
          label="Descrição do protocolo"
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
