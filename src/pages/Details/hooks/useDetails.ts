import { useEffect, useState } from "react";
import {
  getProtocolApiError,
  getVisibleLicense,
} from "@/shared/components/LicenseTable/remoteApi";
import type { License } from "@/shared/components/LicenseTable/types";

export function useDetails(id: string) {
  const [license, setLicense] = useState<License>();
  const [error, setError] = useState("");

  async function reload() {
    try {
      const item = await getVisibleLicense(id);
      setLicense(item);
      setError("");
    } catch (requestError) {
      setLicense(undefined);
      setError(getProtocolApiError(requestError));
      throw requestError;
    }
  }

  useEffect(() => {
    let mounted = true;
    getVisibleLicense(id)
      .then((item) => {
        if (mounted) {
          setLicense(item);
          setError("");
        }
      })
      .catch((requestError: unknown) => {
        if (mounted) {
          setLicense(undefined);
          setError(getProtocolApiError(requestError));
        }
      });
    return () => {
      mounted = false;
    };
  }, [id]);

  return { license, reload, error };
}
