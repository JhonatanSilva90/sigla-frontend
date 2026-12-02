import { useEffect, useState } from "react";
import type { TechnicalOpinionForm } from "../types";
import {
  createTechnicalOpinion,
  getProtocolApiError,
  listAssignedProtocols,
} from "@/shared/components/LicenseTable/remoteApi";
import type { License } from "@/shared/components/LicenseTable/types";

const initialValues: TechnicalOpinionForm = {
  processNumber: "",
  requesterName: "",
  opinionDate: "",
  conclusion: "FAVORABLE",
  justification: "",
  observations: "",
};

export function useTechnicalOpinion() {
  const [form, setForm] = useState<TechnicalOpinionForm>(initialValues);
  const [submitted, setSubmitted] = useState(false);
  const [submittedProcess, setSubmittedProcess] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingLicenses, setLoadingLicenses] = useState(true);
  const [error, setError] = useState("");
  const [licenses, setLicenses] = useState<License[]>([]);

  useEffect(() => {
    let mounted = true;
    listAssignedProtocols()
      .then((items) => {
        if (mounted) {
          setLicenses(
            items.filter((license) => license.status === "EM_ANDAMENTO"),
          );
        }
      })
      .catch((cause: unknown) => {
        if (mounted) setError(getProtocolApiError(cause));
      })
      .finally(() => {
        if (mounted) setLoadingLicenses(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  function handleChange<K extends keyof TechnicalOpinionForm>(
    field: K,
    value: TechnicalOpinionForm[K]
  ) {
    setForm((prev) => {
      if (field === "processNumber" && typeof value === "string") {
        return {
          ...prev,
          processNumber: value,
          requesterName: "",
        };
      }
      return { ...prev, [field]: value };
    });
  }

  async function handleSubmit(
    e: Pick<React.FormEvent, "preventDefault">,
  ) {
    e.preventDefault();
    const license = licenses.find((item) => item.id === form.processNumber);

    setLoading(true);
    setError("");
    try {
      if (!license) {
        throw new Error("Selecione um processo em análise válido.");
      }

      await createTechnicalOpinion(license.id, {
        requesterName: form.requesterName,
        opinionDate: form.opinionDate,
        conclusion: form.conclusion,
        justification: form.justification,
        observations: form.observations,
      });
      setSubmittedProcess(license.processo);
      setLicenses((current) =>
        current.filter((item) => item.id !== license.id),
      );
      setSubmitted(true);
    } catch (submitError) {
      setError(getProtocolApiError(submitError));
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setForm(initialValues);
    setError("");
    setSubmitted(false);
    setSubmittedProcess("");
  }

  const isValid =
    form.processNumber.trim() !== "" &&
    form.requesterName.trim() !== "" &&
    form.opinionDate !== "" &&
    form.justification.trim() !== "";

  return {
    form,
    licenses,
    submitted,
    submittedProcess,
    loading,
    loadingLicenses,
    error,
    isValid,
    handleChange,
    handleSubmit,
    handleReset,
  };
}
