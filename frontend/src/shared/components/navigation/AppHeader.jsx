import {
  Box,
  Button,
  IconButton,
  Typography,
  useMediaQuery,
} from "@mui/material";
import {
  Menu,
  Search,
  LayoutDashboard,
  CalendarDays,
  PanelsTopLeft,
} from "lucide-react";
import AccountMenu from "../account/AccountMenu.jsx";
import { mobileNavigationQuery } from "../../theme/layout.js";

const shortcuts = [
  ["dashboard", "Início", LayoutDashboard],
  ["weekly", "Agenda", CalendarDays],
  ["hub", "Central", PanelsTopLeft],
];
export default function AppHeader({
  title,
  planName,
  account,
  onLogout,
  onOpenMenu,
  onOpenSearch,
  children,
  reading,
  page,
  navigate,
}) {
  const mobile = useMediaQuery(mobileNavigationQuery);
  return (
    <Box
      component="header"
      className={reading ? "workspace-header reading" : "workspace-header"}
    >
      {!reading && (
        <>
          {mobile && (
            <IconButton
              aria-label="Abrir menu"
              onClick={onOpenMenu}
              sx={{ width: 44, height: 44 }}
            >
              <Menu size={21} />
            </IconButton>
          )}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography component="h1" className="workspace-title">
              {title}
            </Typography>
            {planName && (
              <Typography
                variant="caption"
                noWrap
                sx={{
                  color: "text.secondary",
                  display: { xs: "none", md: "block" },
                }}
              >
                {planName}
              </Typography>
            )}
          </Box>
          <Button
            className="page-search"
            aria-label="Encontrar uma página"
            onClick={onOpenSearch}
          >
            <Search size={18} />
            <span>Buscar página</span>
            <kbd>Ctrl K</kbd>
          </Button>
        </>
      )}
      <Box className="quick-tools" role="group" aria-label="Atalhos de estudo">
        {mobile &&
          !reading &&
          shortcuts.map(([key, label, Icon]) => (
            <Button
              key={key}
              className="shortcut"
              aria-label={"Ir para " + label}
              aria-current={key === page ? "page" : undefined}
              onClick={() => navigate(key)}
            >
              <Icon size={19} />
              {label}
            </Button>
          ))}
        {children}
      </Box>
      {!reading && account && (
        <AccountMenu account={account} onLogout={onLogout} />
      )}
    </Box>
  );
}
