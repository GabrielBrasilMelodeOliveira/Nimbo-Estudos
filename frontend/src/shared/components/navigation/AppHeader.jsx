import {
  Box,
  Button,
  Chip,
  IconButton,
  Stack,
  Typography,
  useMediaQuery,
} from "@mui/material";
import { Menu, Search } from "lucide-react";
import AccountMenu from "../account/AccountMenu.jsx";
import { mobileNavigationQuery } from "../../theme/layout.js";

export default function AppHeader({
  title,
  planName,
  account,
  onLogout,
  onOpenMenu,
  onOpenSearch,
}) {
  const mobileNavigation = useMediaQuery(mobileNavigationQuery);
  return (
    <Box
      component="header"
      sx={{
        position: "sticky",
        top: 0,
        zIndex: 1100,
        bgcolor: "background.paper",
        borderBottom: "1px solid",
        borderColor: "divider",
        minWidth: 0,
        px: { xs: 1.5, sm: 2.5 },
        py: 1,
        display: "flex",
        alignItems: "center",
        gap: { xs: 1, sm: 2 },
      }}
    >
      {mobileNavigation && (
        <IconButton
          aria-label="Abrir menu"
          onClick={onOpenMenu}
          sx={{
            width: 44,
            height: 44,
          }}
        >
          <Menu size={22} />
        </IconButton>
      )}
      <Typography
        variant="body2"
        noWrap
        sx={{ flex: 1, minWidth: 0, fontWeight: 600 }}
      >
        <Box
          component="span"
          sx={{
            display: { xs: "none", sm: "inline" },
            color: "text.secondary",
          }}
        >
          Nimbo /{" "}
        </Box>
        {title}
      </Typography>
      <Stack direction="row" sx={{ alignItems: "center", gap: 1, minWidth: 0 }}>
        <Button
          variant="outlined"
          aria-label="Encontrar uma página"
          onClick={onOpenSearch}
          sx={{
            width: { xs: 44, sm: 200, lg: 240 },
            minHeight: 44,
            px: { xs: 1, sm: 1.5 },
            justifyContent: { xs: "center", sm: "flex-start" },
            gap: 1,
          }}
        >
          <Search size={18} />
          <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
            Ir para...
          </Box>
          <Typography
            component="kbd"
            variant="caption"
            sx={{ ml: "auto", display: { xs: "none", md: "inline" } }}
          >
            Ctrl K
          </Typography>
        </Button>
        <Chip
          label={planName || "Concurso de TI"}
          title={planName || "Concurso de TI"}
          variant="outlined"
          sx={{ display: { xs: "none", lg: "flex" }, maxWidth: 220 }}
        />
        {account && <AccountMenu account={account} onLogout={onLogout} />}
      </Stack>
    </Box>
  );
}
