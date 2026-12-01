import { useNotificationContext } from "./notification-context";
import type { NotificationContextValue } from "./types";

/**
 * Hook para consumir o sistema de notificações.
 *
 * @example
 * const { getCount, clearNotification } = useNotifications();
 * const count = getCount("protocols"); // retorna 0 se não houver
 */
export function useNotifications(): NotificationContextValue {
  return useNotificationContext();
}
