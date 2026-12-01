import { useEffect, useState } from "react";
import { getLicenseById } from "@/shared/components/LicenseTable/api";
import type { License } from "@/shared/components/LicenseTable/types";

export function useDetails(id: string) {
  const [license, setLicense] = useState<License>();

  async function reload() {
    const item = await getLicenseById(id);
    setLicense(item);
  }

  useEffect(() => {
    let mounted = true;
    getLicenseById(id).then((item) => mounted && setLicense(item));
    return () => {
      mounted = false;
    };
  }, [id]);

  return { license, reload };
}
