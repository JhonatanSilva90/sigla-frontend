import { useState } from "react";
import type { TechnicalOpinionForm } from "../types";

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
  const [loading, setLoading] = useState(false);

  function handleChange<K extends keyof TechnicalOpinionForm>(
    field: K,
    value: TechnicalOpinionForm[K]
  ) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    // Simula chamada à API
    await new Promise((resolve) => setTimeout(resolve, 800));
    console.info("Parecer Técnico enviado:", form);
    setSubmitted(true);
    setLoading(false);
  }

  function handleReset() {
    setForm(initialValues);
    setSubmitted(false);
  }

  const isValid =
    form.processNumber.trim() !== "" &&
    form.requesterName.trim() !== "" &&
    form.opinionDate !== "" &&
    form.justification.trim() !== "";

  return { form, submitted, loading, isValid, handleChange, handleSubmit, handleReset };
}
