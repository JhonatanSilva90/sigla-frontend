import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProtocolForm } from "./ProtocolForm";

const { createProtocolMock } = vi.hoisted(() => ({
  createProtocolMock: vi.fn(),
}));

vi.mock("@/shared/components/LicenseTable/remoteApi", () => ({
  createProtocol: createProtocolMock,
  getProtocolApiError: (error: unknown) =>
    error instanceof Error
      ? error.message
      : "Não foi possível protocolar a licença.",
}));

vi.mock("@/shared/data/licenciamentoCatalog", () => ({
  ATIVIDADES: [
    {
      id: "activity-1",
      nome: "Atividade de teste",
      licencas: [
        {
          tipo: "Licença Prévia",
          documentos: [
            { id: "document-1", nome: "Matrícula do imóvel", obrigatorio: true },
          ],
        },
      ],
    },
  ],
  LICENSE_TYPES: ["Licença Prévia"],
}));

vi.mock("@/shared/components/DateField/DateField", () => ({
  DateField: ({
    label,
    value,
    onChange,
  }: {
    label: string;
    value: string;
    onChange: (value: string) => void;
  }) => (
    <input
      aria-label={label}
      type="date"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  ),
}));

vi.mock("@/shared/components/FormField/FormField", () => ({
  FormField: ({
    id,
    label,
    value,
    onChange,
  }: {
    id: string;
    label: string;
    value: string;
    onChange: React.ChangeEventHandler<HTMLTextAreaElement>;
  }) => (
    <textarea
      id={id}
      aria-label={label}
      value={value}
      onChange={onChange}
    />
  ),
}));

vi.mock("@/shared/components/FileUpload/FileUpload", () => ({
  FileUpload: ({
    label,
    file,
    onChange,
    accept,
  }: {
    label: string;
    file: File | null;
    onChange: (file: File | null) => void;
    accept?: string;
  }) => (
    <input
      aria-label={file?.name ?? label}
      type="file"
      accept={accept}
      onChange={(event) => onChange(event.currentTarget.files?.[0] ?? null)}
    />
  ),
}));

async function selectOption(
  user: ReturnType<typeof userEvent.setup>,
  label: string,
  option: string,
) {
  await user.click(screen.getByRole("combobox", { name: label }));
  await user.click(await screen.findByRole("option", { name: option }));
}

describe("ProtocolForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("submits protocol metadata and original files to the API", async () => {
    const user = userEvent.setup();
    const file = new File(["document contents"], "matricula.pdf", {
      type: "application/pdf",
    });
    render(<ProtocolForm />);

    await selectOption(user, "Tipo de Atividade", "Atividade de teste");
    await selectOption(user, "Tipo de Licença", "Licença Prévia");
    fireEvent.change(screen.getByLabelText("Data de Protocolo"), {
      target: { value: "2026-12-01" },
    });
    fireEvent.change(screen.getByLabelText("Descrição"), {
      target: { value: "Protocolo de teste" },
    });
    fireEvent.change(screen.getByLabelText("Anexo"), {
      target: { files: [file] },
    });

    await user.click(screen.getByRole("button", { name: "Protocolar" }));

    await waitFor(() => {
      expect(createProtocolMock).toHaveBeenCalledWith({
        activityId: "activity-1",
        activityName: "Atividade de teste",
        licenseType: "Licença Prévia",
        protocolDate: "2026-12-01",
        description: "Protocolo de teste",
        documents: [
          {
            categoryId: "document-1",
            name: "Matrícula do imóvel",
            file,
          },
        ],
      });
    });
    expect(await screen.findByText("Licença protocolada com sucesso.")).toBeInTheDocument();
  });

  it("blocks submission when a required document is missing", async () => {
    const user = userEvent.setup();
    render(<ProtocolForm />);

    await selectOption(user, "Tipo de Atividade", "Atividade de teste");
    await selectOption(user, "Tipo de Licença", "Licença Prévia");
    fireEvent.change(screen.getByLabelText("Data de Protocolo"), {
      target: { value: "2026-12-01" },
    });

    await user.click(screen.getByRole("button", { name: "Protocolar" }));

    expect(
      await screen.findByText("Anexe o documento obrigatório: Matrícula do imóvel"),
    ).toBeInTheDocument();
    expect(createProtocolMock).not.toHaveBeenCalled();
  });
});
