import { useEffect, useMemo, useState } from "react";
import { deleteLicense, listLicenses, updateLicenseStatus } from "../api";
import type { LicenseStatus, License } from "../types";

const ROWS_PER_PAGE = 10;

interface UseLicenseTableReturn {
  data: License[];
  status: LicenseStatus | "TODOS";
  setStatus: (s: LicenseStatus | "TODOS") => void;
  page: number;
  setPage: (p: number) => void;
  totalPages: number;
  removeLicense: (id: string) => Promise<void>;
  changeStatus: (id: string, status: LicenseStatus) => Promise<void>;
}

export function useLicenseTable(): UseLicenseTableReturn {
  const [status, setStatus] = useState<LicenseStatus | "TODOS">("TODOS");
  const [page, setPage] = useState(1);
  const [licenses, setLicenses] = useState<License[]>([]);

  useEffect(() => {
    let mounted = true;
    listLicenses().then((items) => mounted && setLicenses(items));
    return () => {
      mounted = false;
    };
  }, []);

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

  async function removeLicense(id: string) {
    await deleteLicense(id);
    setLicenses((prev) => prev.filter((item) => item.id !== id));
  }

  async function changeStatus(id: string, value: LicenseStatus) {
    const updated = await updateLicenseStatus(id, value);
    setLicenses((prev) => prev.map((item) => (item.id === id ? updated : item)));
  }

  return {
    data,
    status,
    setStatus: handleSetStatus,
    page,
    setPage,
    totalPages,
    removeLicense,
    changeStatus,
  };
}
