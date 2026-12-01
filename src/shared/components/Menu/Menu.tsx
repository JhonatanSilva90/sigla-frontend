import { Badge, Box, Typography } from "@mui/material";
import { NavLink } from "react-router-dom";
import styles from "./Menu.module.scss";

export interface MenuItem {
  label: string;
  path: string;
  /** Contagem de notificações — exibida como badge. Não renderiza se 0 ou undefined. */
  badge?: number;
}

interface MenuProps {
  title: string;
  items: MenuItem[];
}

export function Menu({ title, items }: MenuProps) {
  return (
    <Box className={styles.sidebar}>
      <Typography variant="body2" className={styles.title}>
        {title}
      </Typography>

      <nav className={styles.nav}>
        {items.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              isActive ? `${styles.link} ${styles.active}` : styles.link
            }
          >
            {item.badge && item.badge > 0 ? (
              <Badge
                badgeContent={item.badge}
                color="error"
                sx={{
                  "& .MuiBadge-badge": {
                    fontSize: "0.6rem",
                    height: 16,
                    minWidth: 16,
                  },
                }}
              >
                <span className={styles.labelText}>{item.label}</span>
              </Badge>
            ) : (
              item.label
            )}
          </NavLink>
        ))}
      </nav>
    </Box>
  );
}
