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
import { FormField, DateField, FileUpload } from "@/shared/components";
import styles from "./ProtocolForm.module.scss";
import { useState } from "react";
import { ATIVIDADES, LICENSE_TYPES } from "@/shared/data/licenciamentoCatalog";
import type {
  AtividadeLicenciada,
  TipoLicenca,
} from "@/shared/types/licenciamento.types";
import { createLicense } from "@/shared/components/LicenseTable/api";
import type {
  DocumentFile,
  License,
} from "@/shared/components/LicenseTable/types";
import { useAuth } from "@/shared/auth/auth-context";

export function ProtocolForm() {
  const { user } = useAuth();
  const [form, setForm] = useState({ protocolo: "", data: "", descricao: "" });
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
    setLoading(true);
    setError("");
    setSuccess("");

    try {
    const atividadeNome = atividade?.nome ?? "Atividade não informada";

    const requiredDocuments = documentos.filter((doc) => doc.obrigatorio);
    const missingDocument = requiredDocuments.find((doc) => !files[doc.id]);
    if (missingDocument) {
      throw new Error(`Anexe o documento obrigatório: ${missingDocument.nome}`);
    }

    const uploadedDocuments: DocumentFile[] = [];
    for (const documento of documentos) {
      const file = files[documento.id];
      if (!file) continue;

      const url = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Não foi possível ler o arquivo."));
        reader.readAsDataURL(file);
      });

      uploadedDocuments.push({
        id: documento.id,
        nome: documento.nome,
        tipo: file.type || "Arquivo",
        url,
        dataUpload: form.data,
      });
    }

    const license: Omit<License, "id"> = {
      processo: form.protocolo || "PROTO-PENDENTE",
      empreendimento: atividadeNome,
      tipoLicenca: licenseType || "Licença Ambiental",
      status: "PROTOCOLADO",
      protocolOwnerId: user?.id,
      protocolOwnerName: user?.name,
      validade: form.data,
      cliente: {
        nome: "Cliente não informado",
        cpf: "",
        email: "",
        telefone: "",
      },
      responsavelTecnico: {
        nome: "",
        cpf: "",
        rg: "",
        sexo: "",
        dataNascimento: "",
        naturalidade: "",
        nacionalidade: "",
        profissao: "",
        conselho: "",
        registroConselho: "",
        especializacoes: "",
        telefone: "",
        celular: "",
        email: "",
        endereco: "",
        numero: "",
        bairro: "",
        municipio: "",
        cep: "",
      },
      tramitacoes: [{ data: form.data, descricao: form.descricao, orgao: "Órgão Ambiental" }],
      documentos: uploadedDocuments,
      observacoes: form.descricao,
      titulosEmitidos: [],
      andamentoProcesso: [{ nome: "Protocolo", concluido: true, data: form.data }],
      zipDocumentosUrl: "",
    };

    await createLicense(license);
    setForm({ protocolo: "", data: "", descricao: "" });
    setLicenseType("");
    setActivityId("");
    setFiles({});
    setSuccess("Licença protocolada com sucesso.");
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Não foi possível protocolar a licença.",
      );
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
