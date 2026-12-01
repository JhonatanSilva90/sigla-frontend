import { useEffect } from "react";
import { Box } from "@mui/material";
import { Menu } from "@/shared/components";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/shared/auth/auth-context";
import { getRoleHome } from "@/shared/auth/roleUtils";
import type { Role } from "@/shared/auth/roles";
import { useNotifications } from "@/shared/notifications";

type RoleLayoutProps = {
  title: string;
  menuItems: { label: string; path: string }[];
  allowedRoles: Role[];
};

export function RoleLayout({ title, menuItems, allowedRoles }: RoleLayoutProps) {
  const { user } = useAuth();
  const { getCount, clearNotification } = useNotifications();
  const location = useLocation();

  // Auto-clear: quando o usuário acessa uma rota, zera a notificação do path correspondente
  useEffect(() => {
    const currentSegment = location.pathname.split("/").filter(Boolean).pop();
    if (currentSegment) {
      clearNotification(currentSegment);
    }
  }, [location.pathname, clearNotification]);

  if (!user || !allowedRoles.includes(user.role)) {
    return user ? <Navigate to={getRoleHome(user.role)} replace /> : <Navigate to="/login" replace />;
  }

  // Injeta badge counts nos itens do menu
  const itemsWithBadges = menuItems.map((item) => ({
    ...item,
    badge: getCount(item.path),
  }));

  return (
    <Box display="flex">
      <Menu title={title} items={itemsWithBadges} />
      <Box flex={1} sx={{ marginLeft: "240px" }}>
        <Outlet />
      </Box>
    </Box>
  );
}
