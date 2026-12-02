import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { License } from "@/shared/components/LicenseTable/types";

const { listAssignedProtocolsMock, createTechnicalOpinionMock } = vi.hoisted(
  () => ({
    listAssignedProtocolsMock: vi.fn(),
    createTechnicalOpinionMock: vi.fn(),
  }),
);

vi.mock("@/shared/components/LicenseTable/remoteApi", () => ({
  listAssignedProtocols: listAssignedProtocolsMock,
  createTechnicalOpinion: createTechnicalOpinionMock,
  getProtocolApiError: (error: unknown) =>
    error instanceof Error ? error.message : "Request failed",
}));

import { useTechnicalOpinion } from "./useTechnicalOpinion";

const assignedProtocol = {
  id: "license-1",
  processo: "SIGLA-2026-AB12CD34",
  empreendimento: "Atividade de teste",
  status: "EM_ANDAMENTO",
  cliente: { nome: "" },
} as License;

describe("useTechnicalOpinion", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    listAssignedProtocolsMock.mockResolvedValue([assignedProtocol]);
    createTechnicalOpinionMock.mockResolvedValue({});
  });

  it("loads assigned protocols and submits the form through the real API", async () => {
    const { result } = renderHook(() => useTechnicalOpinion());

    await waitFor(() => {
      expect(result.current.loadingLicenses).toBe(false);
    });
    expect(result.current.licenses).toEqual([assignedProtocol]);

    act(() => {
      result.current.handleChange("processNumber", assignedProtocol.id);
      result.current.handleChange("requesterName", "Requerente");
      result.current.handleChange("opinionDate", "2026-12-10");
      result.current.handleChange("justification", "Atende aos requisitos.");
    });

    await act(async () => {
      await result.current.handleSubmit({
        preventDefault: vi.fn(),
      });
    });

    expect(createTechnicalOpinionMock).toHaveBeenCalledWith(
      assignedProtocol.id,
      {
        requesterName: "Requerente",
        opinionDate: "2026-12-10",
        conclusion: "FAVORABLE",
        justification: "Atende aos requisitos.",
        observations: "",
      },
    );
    expect(result.current.submitted).toBe(true);
  });

  it("reports errors while loading assigned protocols", async () => {
    listAssignedProtocolsMock.mockRejectedValue(new Error("Service unavailable"));
    const { result } = renderHook(() => useTechnicalOpinion());

    await waitFor(() => {
      expect(result.current.error).toBe("Service unavailable");
    });
    expect(result.current.licenses).toEqual([]);
    expect(result.current.loadingLicenses).toBe(false);
  });
});
