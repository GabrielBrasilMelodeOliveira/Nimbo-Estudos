import { recoverCompanion } from "../../utils/companionRecovery.js";
import {
  Badge,
  Box,
  Button,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  Stack,
  Tooltip,
  Typography,
  useMediaQuery,
} from "@mui/material";
import {
  ChevronDown,
  LocateFixed,
  Cloud,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react";
import { designColors } from "../../theme/designColors.js";

import { mobileNavigationQuery, sidebarWidths } from "../../theme/layout.js";

export default function Sidebar({
  mainMenu,
  extraMenu,
  page,
  navigate,
  pending,
  version,
  collapsed,
  onToggleCollapsed,
  mobileOpen,
  onMobileClose,
  more,
  onToggleMore,
}) {
  const isMobile = useMediaQuery(mobileNavigationQuery);
  const compact = collapsed && !isMobile;
  const width = isMobile
    ? "min(82vw,288px)"
    : compact
      ? sidebarWidths.compact
      : sidebarWidths.medium;
  const menus = [...mainMenu, ...extraMenu];
  const groups = [
    ["Planejar", ["dashboard", "weekly", "edital"]],
    ["Praticar", ["hub", "cycle", "flashcards", "questions", "reviews"]],
    ["Biblioteca e resultados", ["materials", "errors", "exams", "analytics"]],
  ];
  const secondary = menus.filter(
    (item) => !groups.some(([, ids]) => ids.includes(item.key)),
  );
  const navigationItem = (item) => {
    const selected = page === item.key;
    const hasPending = item.key === "reviews" && pending > 0;
    return (
      <Tooltip
        key={item.key}
        title={compact ? item.label : ""}
        placement="right"
        arrow
      >
        <ListItemButton
          component="button"
          type="button"
          selected={selected}
          aria-label={item.label}
          aria-current={selected ? "page" : undefined}
          aria-description={
            hasPending ? `${pending} revisões pendentes` : undefined
          }
          onClick={() => navigate(item.key)}
          sx={{
            width: "100%",
            minWidth: 0,
            minHeight: isMobile ? 46 : 39,
            my: 0.25,
            borderRadius: "10px",
            px: compact ? 1 : 1.5,
            gap: 1.5,
            justifyContent: compact ? "center" : "flex-start",
            color: "#d3e5f1",
            textAlign: "left",
            "&.Mui-selected, &.Mui-selected:hover": {
              bgcolor: "#255276",
              boxShadow: "inset 3px 0 #7cdee2",
              color: "common.white",
            },
            "&:hover": { bgcolor: "primary.dark", color: "common.white" },
            "&:focus-visible": {
              outline: "2px solid",
              outlineColor: "primary.light",
              outlineOffset: -2,
            },
          }}
        >
          <Badge
            variant="dot"
            color="secondary"
            invisible={!compact || !hasPending}
            sx={{ flexShrink: 0 }}
          >
            <item.icon size={20} aria-hidden="true" />
          </Badge>
          {!compact && (
            <Typography
              component="span"
              variant="body2"
              sx={{
                flex: 1,
                minWidth: 0,
                overflowWrap: "anywhere",
                fontWeight: selected ? 700 : 500,
              }}
            >
              {item.label}
            </Typography>
          )}
          {!compact && hasPending && (
            <Box
              component="span"
              sx={{
                flexShrink: 0,
                bgcolor: "primary.main",
                color: "common.white",
                borderRadius: 3,
                px: 0.75,
                fontSize: 12,
              }}
            >
              {pending}
            </Box>
          )}
        </ListItemButton>
      </Tooltip>
    );
  };
  return (
    <Drawer
      variant={isMobile ? "temporary" : "permanent"}
      open={!isMobile || mobileOpen}
      onClose={onMobileClose}
      slotProps={{
        paper: {
          component: "aside",
          "aria-label": "Barra lateral principal",
          sx: {
            width,
            boxSizing: "border-box",
            minWidth: 0,
            maxWidth: "100vw",
            overflowX: "hidden",
            overflowY: "auto",
            bgcolor: designColors.sidebar,
            scrollbarWidth: "thin",
            scrollbarColor: "#426584 transparent",
            color: "#d3e5f1",
            borderRight: 0,
            ...(!isMobile && !compact
              ? {
                  "@media (min-width:1021px)": { width: sidebarWidths.medium },
                  "@media (min-width:1261px)": { width: sidebarWidths.wide },
                }
              : {}),
          },
        },
      }}
    >
      <Stack
        direction={compact ? "column" : "row"}
        spacing={0.5}
        sx={{ alignItems: "center", p: 1.5, minWidth: 0 }}
      >
        <Button
          aria-label="Ir para o início"
          onClick={() => navigate("dashboard")}
          sx={{
            color: "inherit",
            p: 0.5,
            minWidth: 0,
            flex: compact ? undefined : 1,
            justifyContent: "flex-start",
            gap: 1,
          }}
        >
          <Box
            sx={{
              bgcolor: "#255276",
              color: "common.white",
              p: 0.75,
              borderRadius: "10px",
              display: "flex",
              flexShrink: 0,
            }}
          >
            <Cloud size={23} strokeWidth={2.6} />
          </Box>
          {!compact && (
            <Typography
              component="span"
              sx={{
                color: "common.white",
                fontWeight: 800,
                fontSize: 24,
                letterSpacing: -1,
              }}
            >
              Nimbo
            </Typography>
          )}
        </Button>
        <Tooltip
          title={
            isMobile
              ? "Fechar menu"
              : compact
                ? "Expandir barra lateral"
                : "Recolher barra lateral"
          }
        >
          <IconButton
            aria-label={
              isMobile
                ? "Fechar menu"
                : compact
                  ? "Expandir barra lateral"
                  : "Recolher barra lateral"
            }
            aria-expanded={isMobile ? mobileOpen : !compact}
            onClick={isMobile ? onMobileClose : onToggleCollapsed}
            sx={{ color: "inherit", flexShrink: 0, width: 36, height: 36 }}
          >
            {isMobile ? (
              <X size={20} />
            ) : compact ? (
              <PanelLeftOpen size={20} />
            ) : (
              <PanelLeftClose size={20} />
            )}
          </IconButton>
        </Tooltip>
      </Stack>
      <Box
        component="nav"
        aria-label="Navegação principal"
        sx={{ px: 1, minWidth: 0 }}
      >
        {groups.map(([label, ids]) => {
          const items = ids
            .map((id) => menus.find((item) => item.key === id))
            .filter(Boolean);
          if (!items.length) return null;
          return (
            <Box key={label} sx={{ mb: 1 }}>
              {!compact && (
                <Typography
                  component="div"
                  sx={{
                    px: 1.5,
                    pt: 0.65,
                    pb: 0.4,
                    fontSize: 10.5,
                    fontWeight: 730,
                    textTransform: "uppercase",
                    letterSpacing: "1.4px",
                    color: "#9dbbd0",
                  }}
                >
                  {label}
                </Typography>
              )}
              <List disablePadding>{items.map(navigationItem)}</List>
            </Box>
          );
        })}
        {isMobile && secondary.length > 0 && (
          <Button
            onClick={onToggleMore}
            aria-expanded={more}
            aria-controls="additional-navigation"
            sx={{
              width: "100%",
              minWidth: 0,
              color: "inherit",
              gap: 1,
              justifyContent: "space-between",
              textAlign: "left",
              px: 1.5,
            }}
          >
            <Typography
              component="span"
              variant="body2"
              sx={{ minWidth: 0, overflowWrap: "anywhere" }}
            >
              Outras ferramentas
            </Typography>
            <ChevronDown
              size={17}
              style={{
                flexShrink: 0,
                transform: more ? "rotate(180deg)" : undefined,
              }}
            />
          </Button>
        )}
        <List
          id="additional-navigation"
          disablePadding
          hidden={isMobile && !more}
          sx={{
            borderTop: "1px solid #ffffff24",
            pt: 1,
            "&[hidden]": { display: "none" },
          }}
        >
          {secondary.map(navigationItem)}
        </List>
      </Box>
      <Tooltip title="Recuperar companheiro" placement="right">
        <Button
          aria-label="Recuperar companheiro"
          onClick={() => {
            recoverCompanion();
            navigate("collection");
          }}
          sx={{
            mt: "auto",
            mx: 1,
            color: "inherit",
            minWidth: 0,
            gap: 1,
            py: 1,
            fontSize: 12,
          }}
        >
          <LocateFixed size={20} />
          {!compact && "Recuperar companheiro"}
        </Button>
      </Tooltip>
      <Typography
        variant="caption"
        sx={{
          px: compact ? 1 : 2.5,
          py: 1,
          fontSize: 11,
          color: "#a9c7db",
          textAlign: compact ? "center" : "left",
          overflowWrap: "anywhere",
        }}
      >
        {compact ? `v${version}` : `Nimbo v${version}`}
      </Typography>
    </Drawer>
  );
}
