import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/shared/auth/auth-context";
import { NotificationContext } from "./notification-context";
import { fetchNotificationsByRole } from "./notificationService";
import type { NotificationMap } from "./types";

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const role = user?.role;
  const [counts, setCounts] = useState<NotificationMap>({});

  const load = useCallback(async () => {
    if (!role) {
      setCounts({});
      return;
    }
    const data = await fetchNotificationsByRole(role);
    setCounts(data);
  }, [role]);

  useEffect(() => {
    let cancelled = false;

    if (!role) {
      return;
    }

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
    (path: string): number => (role ? counts[path] ?? 0 : 0),
    [counts, role]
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
