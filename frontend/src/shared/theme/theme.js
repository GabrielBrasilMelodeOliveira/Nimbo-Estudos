import { surfaceStyles } from "./surfaceStyles.js";
import { designColors, statusColors, withOpacity } from "./designColors.js";
import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    primary: {
      main: designColors.primary,
      light: designColors.accent,
      dark: designColors.primaryDark,
      contrastText: designColors.paper,
    },
    secondary: { main: designColors.accent, contrastText: designColors.dark },
    background: { default: designColors.background, paper: designColors.paper },
    text: { primary: designColors.text, secondary: designColors.muted },
    divider: designColors.border,
    success: { main: statusColors.success },
    error: { main: statusColors.error },
    warning: { main: statusColors.warning },
    info: { main: designColors.primary },
    action: {
      hover: withOpacity(designColors.accent, 0.06),
      selected: withOpacity(designColors.accent, 0.12),
      focus: withOpacity(designColors.accent, 0.16),
    },
  },
  typography: {
    fontFamily: '"Inter Variable", sans-serif',
    button: { textTransform: "none", fontWeight: 630, lineHeight: 1.45 },
    h6: {
      fontSize: "1.075rem",
      lineHeight: 1.4,
      fontWeight: 710,
      letterSpacing: "-.025em",
    },
    h5: { fontSize: "1.35rem", fontWeight: 730, letterSpacing: "-.03em" },
    h4: { fontSize: "1.75rem", fontWeight: 750, letterSpacing: "-.035em" },
    body1: { fontSize: ".9375rem", lineHeight: 1.55 },
    body2: { fontSize: ".875rem", lineHeight: 1.5 },
    overline: {
      fontSize: ".7rem",
      lineHeight: 1.6,
      fontWeight: 720,
      letterSpacing: ".07em",
    },
    subtitle1: { fontWeight: 650 },
    subtitle2: { fontWeight: 640 },
    caption: { fontSize: ".78rem", lineHeight: 1.5 },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 16,
          boxShadow: "0 24px 80px #091f3836",
          "&.MuiDialog-paperFullScreen": { borderRadius: 0 },
        },
      },
    },
    MuiDialogActions: {
      styleOverrides: {
        root: {
          flexWrap: "wrap",
          gap: 8,
          padding: "14px 20px",
          "&>:not(style)~:not(style)": { marginLeft: 0 },
        },
      },
    },
    MuiFormLabel: {
      styleOverrides: { root: { fontSize: "0.9rem", fontWeight: 550 } },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          minWidth: 0,
          fontWeight: 620,
          fontSize: "0.87rem",
          paddingInline: 14,
        },
      },
    },
    MuiTooltip: { styleOverrides: { tooltip: { fontSize: 13 } } },
    MuiAccordionSummary: {
      styleOverrides: {
        root: { minHeight: 52, "& .MuiTypography-root": { fontWeight: 650 } },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { borderRadius: 6, backgroundColor: designColors.surface },
      },
    },

    MuiTypography: { styleOverrides: { root: { overflowWrap: "anywhere" } } },
    MuiTabs: {
      defaultProps: {
        variant: "scrollable",
        scrollButtons: "auto",
        allowScrollButtonsMobile: true,
      },
      styleOverrides: { root: { minWidth: 0, maxWidth: "100%" } },
    },
    MuiAutocomplete: {
      styleOverrides: {
        root: { minWidth: 0 },
        option: { overflowWrap: "anywhere" },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 2 },
      styleOverrides: {
        root: {
          backgroundImage: "none",
          minWidth: 0,
          "&.MuiPaper-outlined": {
            boxShadow: surfaceStyles.cardShadow,
            borderRadius: surfaceStyles.borderRadius,
          },
        },
      },
    },
    MuiButtonBase: {
      defaultProps: { disableRipple: true },
      styleOverrides: {
        root: {
          "&.Mui-focusVisible": {
            outline: `2px solid ${designColors.primary}`,
            outlineOffset: 2,
          },
        },
      },
    },
    MuiTextField: { defaultProps: { size: "small", fullWidth: true } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          minWidth: 0,
          gap: 6,
          borderRadius: 9,
          minHeight: 38,
          "&.MuiButton-sizeSmall": { minHeight: 32 },
          "& .MuiButton-startIcon, & .MuiButton-endIcon": { margin: 0 },
          flexShrink: 0,
          "@media (pointer: coarse)": { minHeight: 44 },
          "&.MuiButton-outlined": { borderColor: designColors.border },
          "&.MuiButton-outlined:hover": {
            borderColor: designColors.borderHover,
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { maxWidth: "100%", fontWeight: 550 },
        outlined: { borderColor: designColors.border },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: designColors.paper,
          minWidth: 0,
          maxWidth: "100%",
          minHeight: 44,
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: designColors.border,
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: designColors.borderHover,
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: designColors.primary,
          },
          "&.Mui-error .MuiOutlinedInput-notchedOutline": {
            borderColor: statusColors.error,
          },
        },
        input: {
          fontSize: 14,
          padding: "10px 12px",
          boxSizing: "content-box",
          height: "1.5em",
          "@media (max-width:599px)": { fontSize: 16 },
          "&.MuiInputBase-inputMultiline": { height: "auto", padding: 0 },
        },
      },
    },
    MuiSelect: { styleOverrides: { select: { minWidth: 0 } } },
    MuiFormControl: { styleOverrides: { root: { minWidth: 0 } } },
    MuiIconButton: {
      defaultProps: { size: "small" },
      styleOverrides: {
        root: {
          minWidth: 34,
          minHeight: 34,
          "@media (pointer: coarse)": { minWidth: 44, minHeight: 44 },
        },
      },
    },
  },
});
