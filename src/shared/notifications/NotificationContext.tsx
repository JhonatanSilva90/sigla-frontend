import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useCurrentUser } from "@/shared/auth/useCurrentUser";
import { NotificationContext } from "./notification-context";
import { fetchNotificationsByRole } from "./notificationService";
import type { NotificationMap } from "./types";

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { role } = useCurrentUser();
  const [counts, setCounts] = useState<NotificationMap>({});

  const load = useCallback(async () => {
    const data = await fetchNotificationsByRole(role);
    setCounts(data);
  }, [role]);

  useEffect(() => {
    let cancelled = false;

    void fetchNotificationsByRole(role).then((data) => {
      if (!cancelled) {
        setCounts(data);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [role]);

  const getCount = useCallback(
    (path: string): number => counts[path] ?? 0,
    [counts]
  );

  const clearNotification = useCallback((path: string) => {
    setCounts((prev) => {
      if (!prev[path]) return prev;
      const updated = { ...prev };
      delete updated[path];
      return updated;
    });
  }, []);

  const reload = useCallback(async () => {
    await load();
  }, [load]);

  return (
    <NotificationContext.Provider value={{ getCount, clearNotification, reload }}>
      {children}
    </NotificationContext.Provider>
  );
}
