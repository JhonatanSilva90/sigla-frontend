import { useState } from "react";
import {
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Box,
  Typography,
  Button,
  TextField,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  CircularProgress,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import DownloadIcon from "@mui/icons-material/Download";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import AssignmentIndIcon from "@mui/icons-material/AssignmentInd";
import HistoryIcon from "@mui/icons-material/History";
import PostAddIcon from "@mui/icons-material/PostAdd";
import ManageHistoryIcon from "@mui/icons-material/ManageHistory";
import { useDetails } from "./hooks/useDetails";
import { useNavigate, useParams } from "react-router-dom";
import styles from "./Details.module.scss";
import { useAuth } from "@/shared/auth/auth-context";
import {
  LICENSE_STATUS_LABEL,
  STATUS_FILTERS,
  type LicenseStatus,
} from "@/shared/components/LicenseTable/types";
import { registerTramitation } from "@/shared/components/LicenseTable/api";
import { LicenseStepper } from "@/shared/components/LicenseStepper";
import {
  canEditAdministrativeData,
  canEditOriginalProtocol,
} from "@/shared/auth/roleUtils";

/* ================= TYPES ================= */
interface InfoFieldProps {
  label: string;
  value: string;
}

interface SectionProps {
  title: string;
  children: React.ReactNode;
  defaultExpanded?: boolean;
  icon?: React.ReactNode;
}

/* ================= REUSABLE COMPONENTS ================= */
function InfoField({ label, value }: InfoFieldProps) {
  return (
    <Box className={styles.field}>
      <Typography variant="caption" className={styles.label}>
        {label}
      </Typography>

      <Typography variant="body1" fontWeight={600}>
        {value}
      </Typography>
    </Box>
  );
}

function Section({ title, children, defaultExpanded, icon }: SectionProps) {
  return (
    <Accordion
      disableGutters
      defaultExpanded={defaultExpanded}
      className={styles.accordion}
    >
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Box className={styles.accordionHeader}>
          {icon && <Box className={styles.iconWrapper}>{icon}</Box>}
          <Typography className={styles.accordionTitle}>{title}</Typography>
        </Box>
      </AccordionSummary>

      <AccordionDetails className={styles.accordionDetails}>
        {children}
      </AccordionDetails>
    </Accordion>
  );
}

/* ================= PAGE ================= */
export function Details() {
  // const { id } = { id: "1" };
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  // const { license } = useDetails(id);
  const { license, reload } = useDetails(id ?? "");
  const [status, setStatus] = useState<LicenseStatus>("EM_ANDAMENTO");
  const [data, setData] = useState("");
  const [orgao, setOrgao] = useState("");
  const [descricao, setDescricao] = useState("");
  const [savingTramitation, setSavingTramitation] = useState(false);
  const [tramitationError, setTramitationError] = useState("");
  const [tramitationSuccess, setTramitationSuccess] = useState("");

  async function handleRegisterTramitation() {
    if (!license || !data.trim() || !orgao.trim() || !descricao.trim()) return;

    setSavingTramitation(true);
    setTramitationError("");
    setTramitationSuccess("");

    try {
      await registerTramitation(
        license.id,
        status,
        descricao,
        orgao,
        data,
      );
      await reload();
      setDescricao("");
      setOrgao("");
      setData("");
      setTramitationSuccess("Tramitação registrada com sucesso.");
    } catch (error) {
      setTramitationError(
        error instanceof Error
          ? error.message
          : "Não foi possível registrar a tramitação.",
      );
    } finally {
      setSavingTramitation(false);
    }
  }

  if (!license) {
    return <Typography>Licença não encontrada</Typography>;
  }

  return (
    <Box className={styles.page}>
      <Box className={styles.container}>
        <Typography variant="h5" className={styles.pageTitle}>
          Processo {license.processo}
        </Typography>

        {/* CLIENTE */}
        <Section icon={<PersonOutlineIcon />} title="Cliente" defaultExpanded>
          <Box className={styles.grid}>
            <InfoField label="CPF" value={license.cliente.cpf} />
            <InfoField label="Nome" value={license.cliente.nome} />
            <InfoField label="E-mail" value={license.cliente.email} />
            <InfoField label="Telefone" value={license.cliente.telefone} />
          </Box>
        </Section>

        {/* RESPONSÁVEL TÉCNICO */}
        <Section
          icon={<AssignmentIndIcon />}
          title="Responsável Técnico"
          defaultExpanded
        >
          <Box className={styles.grid}>
            <InfoField label="Nome" value={license.responsavelTecnico.nome} />
            <InfoField
              label="CREA"
              value={license.responsavelTecnico.registroConselho}
            />
            <InfoField
              label="E-mail"
              value={license.responsavelTecnico.email}
            />
            <InfoField
              label="Telefone"
              value={license.responsavelTecnico.telefone}
            />
          </Box>
        </Section>

        {/* HISTÓRICO */}
        <Section
          icon={<HistoryIcon />}
          title="Histórico de Tramitações"
          defaultExpanded
        >
          <Box className={styles.history}>
            {license.tramitacoes.map((item, index) => (
              <Box key={index} className={styles.historyItem}>
                <Typography variant="caption">{item.data}</Typography>
                <Typography>{item.descricao}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {item.orgao}
                </Typography>
              </Box>
            ))}

            {canEditAdministrativeData(user) && (
              <Box className={styles.tramitationForm}>
                {tramitationError && <Alert severity="error">{tramitationError}</Alert>}
                {tramitationSuccess && <Alert severity="success">{tramitationSuccess}</Alert>}

                <FormControl size="small" fullWidth>
                  <InputLabel id="tramitation-status-label">Novo status</InputLabel>
                  <Select
                    labelId="tramitation-status-label"
                    label="Novo status"
                    value={status}
                    onChange={(event) => setStatus(event.target.value as LicenseStatus)}
                  >
                    {STATUS_FILTERS.filter((item) => item !== "TODOS").map((item) => (
                      <MenuItem key={item} value={item}>
                        {LICENSE_STATUS_LABEL[item]}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <TextField
                  size="small"
                  label="Data"
                  value={data}
                  onChange={(event) => setData(event.target.value)}
                  placeholder="DD/MM/AAAA"
                />
                <TextField
                  size="small"
                  label="Órgão"
                  value={orgao}
                  onChange={(event) => setOrgao(event.target.value)}
                />
                <TextField
                  size="small"
                  label="Descrição"
                  value={descricao}
                  onChange={(event) => setDescricao(event.target.value)}
                  multiline
                  minRows={3}
                />

                <Box display="flex" justifyContent="flex-end">
                  <Button
                    variant="contained"
                    onClick={() => void handleRegisterTramitation()}
                    disabled={
                      savingTramitation ||
                      !data.trim() ||
                      !orgao.trim() ||
                      !descricao.trim()
                    }
                    startIcon={savingTramitation ? <CircularProgress size={16} color="inherit" /> : undefined}
                  >
                    {savingTramitation ? "Registrando..." : "Registrar tramitação"}
                  </Button>
                </Box>
              </Box>
            )}
          </Box>
        </Section>
        <Section
          icon={<PostAddIcon />}
          title="Titulos Emitidos"
          defaultExpanded
        >
          <Box className={styles.documents}>
            {license.titulosEmitidos.map((title, index) => (
              <Box key={`${title.numeroControle}-${index}`} className={styles.document}>
                <Typography>
                  {title.tipo.replace(/_/g, " ")} - {title.numeroControle}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {title.dataEmissao}
                </Typography>
              </Box>
            ))}
          </Box>
        </Section>

        {/* DOCUMENTOS */}
        <Section
          icon={<PostAddIcon />}
          title="Documentos Anexados"
          defaultExpanded
        >
          <Box className={styles.documents}>
            {license.documentos.map((doc) => (
              <Box key={doc.id} className={styles.document}>
                <Typography>{doc.nome}</Typography>
                <Button
                  size="small"
                  startIcon={<DownloadIcon />}
                  href={doc.url}
                >
                  Download
                </Button>
              </Box>
            ))}
          </Box>
        </Section>

        {/* ANDAMENTO */}
        <Section
          icon={<ManageHistoryIcon />}
          title="Andamento do Processo"
          defaultExpanded
        >
          <LicenseStepper status={license.status} />
        </Section>

        {/* DOWNLOAD ZIP */}
        <Box className={styles.downloadAll}>
          {(canEditAdministrativeData(user) ||
            canEditOriginalProtocol(user, license.protocolOwnerId)) && (
          <Button
            variant="outlined"
            onClick={() => navigate(
              canEditAdministrativeData(user)
                ? `/coordinator/licenses/${license.id}/edit`
                : `/technical-responsible/licenses/${license.id}/edit`,
            )}
          >
            Editar Licença
          </Button>
          )}
          <Button
            variant="contained"
            startIcon={<DownloadIcon />}
            href={license.zipDocumentosUrl}
          >
            Baixar todos os documentos (ZIP)
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
