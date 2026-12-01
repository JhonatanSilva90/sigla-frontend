/**
 * Notification Service
 *
 * Todas as contagens são derivadas dos dados reais (mock por enquanto).
 * Em produção, substituir as funções de cálculo por chamadas HTTP.
 * Nenhum número é hardcoded aqui.
 */
import type { Role } from "@/shared/auth/roles";
import { listLicenses } from "@/shared/components/LicenseTable/api";
import type { License } from "@/shared/components/LicenseTable/types";
import { USER_MOCK } from "@/pages/Users/mocks/user.mock";
import type { NotificationMap } from "./types";

// ---------------------------------------------------------------------------
// Utilitários
// ---------------------------------------------------------------------------

/** Converte "DD/MM/YYYY" em Date */
function parseBRDate(dateStr: string): Date {
  const [day, month, year] = dateStr.split("/").map(Number);
  return new Date(year, month - 1, day);
}

function today(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

// ---------------------------------------------------------------------------
// Cálculos centralizados — sem lógica inline nos componentes
// ---------------------------------------------------------------------------

/**
 * Total de processos com status PROTOCOLADO.
 * Usado por: COORDINATOR, SECRETARY → "protocols"
 */
function countProtocolized(licenses: License[]): number {
  return licenses.filter((l) => l.status === "PROTOCOLADO").length;
}

/**
 * Total de licenças vencidas (status VENCIDA ou validade < hoje).
 * Usado por: COORDINATOR, SECRETARY, ANALYST → "licenses"
 */
function countExpiredLicenses(licenses: License[]): number {
  const t = today();
  return licenses.filter((l) => {
    if (l.status === "VENCIDA") return true;
    return parseBRDate(l.validade) < t;
  }).length;
}

/**
 * Total de usuários com dataValidadeCadastro expirado.
 * Usado por: COORDINATOR, SECRETARY → "users"
 */
function countExpiredUsers(): number {
  const t = today();
  return USER_MOCK.filter((u) => {
    if (!u.dataValidadeCadastro) return false;
    return parseBRDate(u.dataValidadeCadastro) < t;
  }).length;
}

/**
 * Total de licenças em análise (EM_ANDAMENTO) com atualizações pendentes.
 * Usado por: ANALYST → "analyses"
 */
function countLicensesInAnalysis(licenses: License[]): number {
  return licenses.filter((l) => l.status === "EM_ANDAMENTO").length;
}

/**
 * Total de processos com movimentações não visualizadas pelo RT.
 * Critério mock: processos EM_ANDAMENTO ou PROTOCOLADO.
 * Usado por: TECHNICAL_RESPONSIBLE → "tracker"
 */
function countTrackerMovements(licenses: License[]): number {
  return licenses.filter(
    (l) => l.status === "EM_ANDAMENTO" || l.status === "PROTOCOLADO"
  ).length;
}

// ---------------------------------------------------------------------------
// Mapa de notificações por role — fonte única de verdade
// ---------------------------------------------------------------------------

function buildNotificationMap(role: Role, licenses: License[]): NotificationMap {
  switch (role) {
    case "COORDINATOR":
    case "SECRETARY":
      return {
        protocols: countProtocolized(licenses),
        licenses: countExpiredLicenses(licenses),
        users: countExpiredUsers(),
      };

    case "ANALYST":
      return {
        licenses: countExpiredLicenses(licenses),
        analyses: countLicensesInAnalysis(licenses),
      };

    case "TECHNICAL_RESPONSIBLE":
      return {
        tracker: countTrackerMovements(licenses),
      };

    default:
      return {};
  }
}

// ---------------------------------------------------------------------------
// API pública — simulação de chamada assíncrona
// ---------------------------------------------------------------------------

/**
 * Simula chamada à API que retorna contagens de notificações para a role.
 * Em produção, substituir pelo client HTTP real.
 */
export async function fetchNotificationsByRole(
  role: Role
): Promise<NotificationMap> {
  await new Promise((resolve) => setTimeout(resolve, 300));
  const licenses = await listLicenses();
  return buildNotificationMap(role, licenses);
}
