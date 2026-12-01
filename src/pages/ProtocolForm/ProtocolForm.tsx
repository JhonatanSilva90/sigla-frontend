import {
  Alert,
  Box,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  CircularProgress,
} from "@mui/material";
import { FormField } from "@/shared/components/FormField/FormField";
import { DateField } from "@/shared/components/DateField/DateField";
import { FileUpload } from "@/shared/components/FileUpload/FileUpload";
import styles from "./ProtocolForm.module.scss";
import { useState } from "react";
import { ATIVIDADES, LICENSE_TYPES } from "@/shared/data/licenciamentoCatalog";
import type {
  AtividadeLicenciada,
  TipoLicenca,
} from "@/shared/types/licenciamento.types";
import { createProtocol, getProtocolApiError } from "@/shared/components/LicenseTable/remoteApi";

export function ProtocolForm() {
  const [form, setForm] = useState({ data: "", descricao: "" });
  const [licenseType, setLicenseType] = useState<TipoLicenca | "">("");
  const [activityId, setActivityId] = useState<string>("");
  const [files, setFiles] = useState<Record<string, File | null>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { id, value } = e.target;
    setForm((p) => ({ ...p, [id]: value }));
  }

  async function handleSubmit() {
    if (!atividade || !licenseType || !form.data) return;

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const requiredDocuments = documentos.filter((doc) => doc.obrigatorio);
      const missingDocument = requiredDocuments.find((doc) => !files[doc.id]);
      if (missingDocument) {
        throw new Error(`Anexe o documento obrigatório: ${missingDocument.nome}`);
      }

      await createProtocol({
        activityId: atividade.id,
        activityName: atividade.nome,
        licenseType,
        protocolDate: form.data,
        description: form.descricao,
        documents: documentos.flatMap((documento) => {
          const file = files[documento.id];
          return file
            ? [{ categoryId: documento.id, name: documento.nome, file }]
            : [];
        }),
      });

      setForm({ data: "", descricao: "" });
      setLicenseType("");
      setActivityId("");
      setFiles({});
      setSuccess("Licença protocolada com sucesso.");
    } catch (submitError) {
      setError(getProtocolApiError(submitError));
    } finally {
      setLoading(false);
    }
  }

  function handleFileChange(docId: string, file: File | null) {
    setFiles((p) => ({ ...p, [docId]: file }));
  }

  const atividade: AtividadeLicenciada | undefined = ATIVIDADES.find(
    (a) => a.id === activityId,
  );

  const documentos =
    atividade?.licencas.find((l) => l.tipo === licenseType)?.documentos || [];

  return (
    <Box className={styles.container}>
      <Typography variant="h6">Protocolo de Licença</Typography>

      {error && <Alert severity="error">{error}</Alert>}
      {success && <Alert severity="success">{success}</Alert>}

      {/* GRID SOMENTE DOS SELECTS */}
      <Box className={styles.selectsGrid}>
        <FormControl variant="outlined" size="small">
          <InputLabel id="activity-label" sx={{ color: "var(--grey-700)" }}>
            Tipo de Atividade
          </InputLabel>
          <Select
            labelId="activity-label"
            label="Tipo de Atividade"
            value={activityId}
            onChange={(e) => setActivityId(e.target.value as string)}
          >
            <MenuItem value="" disabled>
              Selecione a atividade
            </MenuItem>
            {ATIVIDADES.map((a) => (
              <MenuItem key={a.id} value={a.id}>
                {a.nome}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl variant="outlined" size="small">
          <InputLabel id="license-type-label" sx={{ color: "var(--grey-700)" }}>
            Tipo de Licença
          </InputLabel>
          <Select
            labelId="license-type-label"
            label="Tipo de Licença"
            value={licenseType}
            onChange={(e) => setLicenseType(e.target.value as TipoLicenca | "")}
          >
            <MenuItem value="" disabled>
              Selecione o tipo de licença
            </MenuItem>
            {LICENSE_TYPES.map((t) => (
              <MenuItem key={t} value={t}>
                {t}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {/* DATA */}
      <Box className={styles.dateField}>
        <DateField
          label="Data de Protocolo"
          value={form.data}
          onChange={(v) => setForm((p) => ({ ...p, data: v }))}
          labelColor="var(--grey-700)"
        />
      </Box>

      {/* DESCRIÇÃO */}
      <Box className={styles.descriptionField}>
        <FormField
          id="descricao"
          label="Descrição"
          value={form.descricao}
          onChange={handleChange}
          labelColor="var(--grey-700)"
          multiline
          minRows={5}
        />
      </Box>

      {/* DOCUMENTOS */}
      <Box mt={4}>
        <Typography variant="subtitle1">Documentos necessários</Typography>

        <Box className={styles.documentsSection}>
          {documentos.length === 0 && (
            <Typography variant="body2">
              Nenhum documento obrigatório para esta combinação.
            </Typography>
          )}

          {documentos.map((doc) => (
            <Box key={doc.id} className={styles.documentRow}>
              <Typography variant="h6" className={styles.documentLabel}>
                {doc.nome} {doc.obrigatorio ? "*" : ""}
              </Typography>

              <Box className={styles.uploadWrapper}>
                <FileUpload
                  label="Anexo"
                  file={files[doc.id] || null}
                  onChange={(f) => handleFileChange(doc.id, f)}
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.txt"
                />
              </Box>
            </Box>
          ))}
        </Box>
      </Box>

      <Box className={styles.actions}>
        <Button
          variant="contained"
          onClick={() => void handleSubmit()}
          disabled={loading || !form.data || !licenseType || !activityId}
          startIcon={loading ? <CircularProgress size={16} color="inherit" /> : undefined}
        >
          {loading ? "Protocolando..." : "Protocolar"}
        </Button>
      </Box>
    </Box>
  );
}
