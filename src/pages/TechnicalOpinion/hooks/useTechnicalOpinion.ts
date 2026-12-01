import { useEffect, useState } from "react";
import type { TechnicalOpinionForm } from "../types";
import {
  listLicenses,
  registerTechnicalOpinion,
} from "@/shared/components/LicenseTable/api";
import type { License } from "@/shared/components/LicenseTable/types";
import { useAuth } from "@/shared/auth/auth-context";

const initialValues: TechnicalOpinionForm = {
  processNumber: "",
  requesterName: "",
  opinionDate: "",
  conclusion: "FAVORABLE",
  justification: "",
  observations: "",
};

export function useTechnicalOpinion() {
  const { user } = useAuth();
  const [form, setForm] = useState<TechnicalOpinionForm>(initialValues);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [licenses, setLicenses] = useState<License[]>([]);

  useEffect(() => {
    let mounted = true;
    listLicenses().then((items) => {
      if (mounted) {
        setLicenses(
          items.filter(
            (license) =>
              license.status === "EM_ANDAMENTO" &&
              (!license.analystId || license.analystId === user?.id),
          ),
        );
      }
    });
    return () => {
      mounted = false;
    };
  }, [user?.id]);

  function handleChange<K extends keyof TechnicalOpinionForm>(
    field: K,
    value: TechnicalOpinionForm[K]
  ) {
    setForm((prev) => {
      if (field === "processNumber" && typeof value === "string") {
        const license = licenses.find((item) => item.id === value);
        return {
          ...prev,
          processNumber: value,
          requesterName: license?.cliente.nome ?? prev.requesterName,
        };
      }
      return { ...prev, [field]: value };
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const license = licenses.find((item) => item.id === form.processNumber);

    setLoading(true);
    setError("");
    try {
      if (!license) {
        throw new Error("Selecione um processo em análise válido.");
      }

      await registerTechnicalOpinion(license.id, {
        requesterName: form.requesterName,
        opinionDate: form.opinionDate,
        conclusion: form.conclusion,
        justification: form.justification,
        observations: form.observations,
        analystId: user?.id,
        analystName: user?.name,
        technicalResponsibleId: license.protocolOwnerId,
        technicalResponsibleName: license.protocolOwnerName,
      });
      setSubmitted(true);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Não foi possível registrar o parecer.",
      );
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setForm(initialValues);
    setError("");
    setSubmitted(false);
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
    loading,
    error,
    isValid,
    handleChange,
    handleSubmit,
    handleReset,
  };
}
