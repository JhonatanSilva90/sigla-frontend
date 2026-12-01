import { createContext, useContext } from "react";
import type { NotificationContextValue } from "./types";

export const NotificationContext = createContext<NotificationContextValue | null>(null);

export function useNotificationContext(): NotificationContextValue {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error(
      "useNotificationContext deve ser usado dentro de <NotificationProvider>"
    );
  }
  return context;
}
