export interface TechnicalOpinionForm {
  processNumber: string;
  requesterName: string;
  opinionDate: string;
  conclusion: "FAVORABLE" | "UNFAVORABLE" | "CONDITIONAL";
  justification: string;
  observations: string;
}

export type OpinionConclusion = TechnicalOpinionForm["conclusion"];

export const OPINION_CONCLUSION_LABELS: Record<OpinionConclusion, string> = {
  FAVORABLE: "Favorável",
  UNFAVORABLE: "Desfavorável",
  CONDITIONAL: "Condicionado",
};
