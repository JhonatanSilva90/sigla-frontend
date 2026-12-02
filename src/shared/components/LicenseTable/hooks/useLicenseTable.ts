import { useEffect, useMemo, useState } from "react";
import {
  archiveLicense,
  getProtocolApiError,
  listVisibleLicenses,
  restoreLicense,
} from "../remoteApi";
import type { LicenseStatus, License } from "../types";

const ROWS_PER_PAGE = 10;

interface UseLicenseTableReturn {
  data: License[];
  status: LicenseStatus | "TODOS";
  setStatus: (s: LicenseStatus | "TODOS") => void;
  archivedView: boolean;
  setArchivedView: (archived: boolean) => void;
  page: number;
  setPage: (p: number) => void;
  totalPages: number;
  updateArchivedState: (id: string) => Promise<void>;
  updatingArchiveId: string | null;
  error: string;
  loading: boolean;
}

export function useLicenseTable(): UseLicenseTableReturn {
  const [status, setStatus] = useState<LicenseStatus | "TODOS">("TODOS");
  const [archivedView, setArchivedView] = useState(false);
  const [page, setPage] = useState(1);
  const [licenses, setLicenses] = useState<License[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingArchiveId, setUpdatingArchiveId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    listVisibleLicenses(archivedView)
      .then((items) => mounted && setLicenses(items))
      .catch((requestError: unknown) => {
        if (mounted) setError(getProtocolApiError(requestError));
      })
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, [archivedView]);

  const filteredData = useMemo(() => {
    return status === "TODOS"
      ? licenses
      : licenses.filter((item) => item.status === status);
  }, [licenses, status]);

  const totalPages = Math.ceil(filteredData.length / ROWS_PER_PAGE);

  const data = useMemo(() => {
    const start = (page - 1) * ROWS_PER_PAGE;
    return filteredData.slice(start, start + ROWS_PER_PAGE);
  }, [filteredData, page]);

  function handleSetStatus(value: LicenseStatus | "TODOS") {
    setStatus(value);
    setPage(1);
  }

  async function updateArchivedState(id: string) {
    setError("");
    setUpdatingArchiveId(id);
    try {
    if (archivedView) {
      await restoreLicense(id);
    } else {
      await archiveLicense(id);
    }
    setLicenses((prev) => prev.filter((item) => item.id !== id));
    } catch (requestError) {
    setError(getProtocolApiError(requestError));
    } finally {
    setUpdatingArchiveId(null);
    }
  }

  return {
    data,
    status,
    setStatus: handleSetStatus,
    archivedView,
    setArchivedView: (archived) => {
    setPage(1);
    setLoading(true);
    setError("");
    setArchivedView(archived);
    },
    page,
    setPage,
    totalPages,
    updateArchivedState,
    updatingArchiveId,
    error,
    loading,
  };
}
