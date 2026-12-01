import { LICENSES_MOCK } from "./mocks/licenses.mock";
import type { License, LicenseStatus } from "./types";

const STORAGE_KEY = "sigla_mock_licenses";

function getInitialLicenses(): License[] {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return LICENSES_MOCK.map((license) => structuredClone(license));

  try {
    return JSON.parse(stored) as License[];
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return LICENSES_MOCK.map((license) => structuredClone(license));
  }
}

let licenses = getInitialLicenses();

function saveLicenses() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(licenses));
}

export async function listLicenses(): Promise<License[]> {
  await new Promise((resolve) => setTimeout(resolve, 120));
  return licenses.map((license) => structuredClone(license));
}

export async function getLicenseById(id: string): Promise<License | undefined> {
  await new Promise((resolve) => setTimeout(resolve, 100));
  const license = licenses.find((item) => item.id === id);
  return license ? structuredClone(license) : undefined;
}

export async function createLicense(
  license: Omit<License, "id">,
): Promise<License> {
  await new Promise((resolve) => setTimeout(resolve, 200));
  const nextId = String(
    licenses.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1,
  );
  const created = { ...license, id: nextId };
  licenses = [...licenses, created];
  saveLicenses();
  return structuredClone(created);
}

export async function updateLicense(
  id: string,
  changes: Partial<License>,
): Promise<License> {
  await new Promise((resolve) => setTimeout(resolve, 200));
  let updated: License | undefined;

  licenses = licenses.map((license) => {
    if (license.id !== id) return license;
    updated = { ...license, ...changes, id };
    return updated;
  });

  if (!updated) throw new Error("Licença não encontrada.");
  saveLicenses();
  return structuredClone(updated);
}

export async function deleteLicense(id: string): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 200));
  licenses = licenses.filter((license) => license.id !== id);
  saveLicenses();
}

export async function updateLicenseStatus(
  id: string,
  status: LicenseStatus,
): Promise<License> {
  return updateLicense(id, { status });
}

export async function assignAnalyst(
  id: string,
  analystId: number,
): Promise<License> {
  return updateLicense(id, { analystId });
}
