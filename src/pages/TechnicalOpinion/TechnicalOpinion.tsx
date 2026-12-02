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
import { DateField, FormField } from "@/shared/components";
import styles from "./TechnicalOpinion.module.scss";
import { useTechnicalOpinion } from "./hooks";
import { OPINION_CONCLUSION_LABELS } from "./types";
import type { OpinionConclusion } from "./types";

export function TechnicalOpinion() {
  const {
    form,
    licenses,
    submitted,
    loading,
    loadingLicenses,
    error,
    isValid,
    handleChange,
    handleSubmit,
    handleReset,
  } = useTechnicalOpinion();

  const selectedLicense = licenses.find((license) => license.id === form.processNumber);

  if (submitted) {
    return (
      <Box className={styles.container}>
        <Typography variant="h6">Parecer Técnico</Typography>
        <Box className={styles.successBox}>
          <Typography variant="body1" fontWeight={600} color="success.main">
            Parecer registrado com sucesso!
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Processo: <strong>{selectedLicense?.processo ?? form.processNumber}</strong>
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Conclusão:{" "}
            <strong>{OPINION_CONCLUSION_LABELS[form.conclusion]}</strong>
          </Typography>
          <Button variant="outlined" size="small" onClick={handleReset}>
            Registrar novo parecer
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Box
      component="form"
      className={styles.container}
      onSubmit={handleSubmit}
      noValidate
    >
      <Typography variant="h6">Parecer Técnico</Typography>

      {error && <Alert severity="error">{error}</Alert>}
      {!loadingLicenses && !error && licenses.length === 0 && (
        <Alert severity="info">
          Não há protocolos em andamento atribuídos para registrar parecer.
        </Alert>
      )}
      {loadingLicenses && <CircularProgress size={24} />}

      <Box className={styles.fieldsGrid}>
        <FormControl variant="outlined" size="small">
          <InputLabel id="process-number-label">Processo em Análise *</InputLabel>
          <Select
            labelId="process-number-label"
            label="Processo em Análise *"
            value={form.processNumber}
            onChange={(e) => handleChange("processNumber", e.target.value)}
          >
            <MenuItem value="" disabled>Selecione um processo</MenuItem>
            {licenses.map((license) => (
              <MenuItem key={license.id} value={license.id}>
                {license.processo} - {license.empreendimento}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormField
          id="requesterName"
          label="Nome do Requerente *"
          value={form.requesterName}
          onChange={(e) => handleChange("requesterName", e.target.value)}
        />
      </Box>

      <Box className={styles.dateField}>
        <DateField
          label="Data do Parecer"
          value={form.opinionDate}
          onChange={(v) => handleChange("opinionDate", v)}
          labelColor="var(--grey-700)"
        />
      </Box>

      <FormControl variant="outlined" size="small" className={styles.conclusionControl}>
        <InputLabel id="conclusion-label" sx={{ color: "var(--grey-700)" }}>
          Conclusão
        </InputLabel>
        <Select
          labelId="conclusion-label"
          label="Conclusão"
          value={form.conclusion}
          onChange={(e) =>
            handleChange("conclusion", e.target.value as OpinionConclusion)
          }
        >
          {(Object.keys(OPINION_CONCLUSION_LABELS) as OpinionConclusion[]).map(
            (key) => (
              <MenuItem key={key} value={key}>
                {OPINION_CONCLUSION_LABELS[key]}
              </MenuItem>
            )
          )}
        </Select>
      </FormControl>

      <Box className={styles.fullWidth}>
        <FormField
          id="justification"
          label="Justificativa *"
          value={form.justification}
          onChange={(e) => handleChange("justification", e.target.value)}
          multiline
          minRows={4}
          maxRows={8}
        />
      </Box>

      <Box className={styles.fullWidth}>
        <FormField
          id="observations"
          label="Observações"
          value={form.observations}
          onChange={(e) => handleChange("observations", e.target.value)}
          multiline
          minRows={3}
          maxRows={6}
        />
      </Box>

      <Box className={styles.actions}>
        <Button
          variant="outlined"
          onClick={handleReset}
          disabled={loading}
          type="button"
        >
          Limpar
        </Button>
        <Button
          variant="contained"
          type="submit"
          disabled={!isValid || loading || loadingLicenses || licenses.length === 0}
          startIcon={loading ? <CircularProgress size={16} color="inherit" /> : undefined}
        >
          {loading ? "Registrando..." : "Registrar Parecer"}
        </Button>
      </Box>
    </Box>
  );
}
