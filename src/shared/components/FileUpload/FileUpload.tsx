import { Button, Typography, IconButton, Box } from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import DeleteForeverIcon from "@mui/icons-material/DeleteForever";
import styles from "./FileUpload.module.scss";

interface FileUploadProps {
  label: string;
  file: File | null;
  onChange: (file: File | null) => void;
  accept?: string;
}

export function FileUpload({ label, file, onChange, accept }: FileUploadProps) {
  const hasFile = Boolean(file);

  return (
    <Box className={styles.upload}>
      <Typography variant="body2">{label}</Typography>

      <Button
        component="label"
        variant={hasFile ? "contained" : "outlined"}
        color="primary"
        className={styles.uploadButton}
        startIcon={!hasFile ? <DownloadIcon fontSize="small" /> : undefined}
      >
        {hasFile ? "Trocar arquivo" : "Selecionar arquivo"}

        <input
          type="file"
          hidden
          accept={accept}
          onChange={(e) => onChange(e.target.files?.[0] || null)}
        />
      </Button>

      {hasFile && (
        <Box className={styles.fileInfo}>
          <Typography variant="caption" className={styles.fileName}>
            {file!.name}
          </Typography>

          <IconButton
            size="small"
            aria-label="Remover arquivo"
            onClick={() => onChange(null)}
          >
            <DeleteForeverIcon fontSize="small" color="error" />
          </IconButton>
        </Box>
      )}
    </Box>
  );
}
