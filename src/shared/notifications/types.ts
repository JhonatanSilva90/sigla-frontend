import type { Role } from "@/shared/auth/roles";

/** Mapa de path relativo → contagem de notificações */
export type NotificationMap = Record<string, number>;

/** Notificações por role */
export type RoleNotificationConfig = Partial<Record<Role, NotificationMap>>;

export interface NotificationContextValue {
  /** Retorna a contagem para um path relativo específico */
  getCount: (path: string) => number;
  /** Zera a notificação de um path */
  clearNotification: (path: string) => void;
  /** Recarrega notificações do serviço */
  reload: () => Promise<void>;
}
