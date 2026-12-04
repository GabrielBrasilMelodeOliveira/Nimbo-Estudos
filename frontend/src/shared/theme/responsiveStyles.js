/** Responsive adapters for the remaining legacy sections, rendered by MUI GlobalStyles. */
export const responsiveStyles = {
  ".responsive-workspace": {
    "& > *, & .view-stack, & .ux-home, & .filter-item, & .form-grid > *, & .MuiStack-root":
      { minWidth: 0 },
    "& .MuiPaper-root, & .review-item-main, & .mock-main, & .note-card": {
      overflowWrap: "anywhere",
    },
    "& .settings-view": { maxWidth: "none" },
    "& .section-toolbar, & .toolbar-buttons, & .reader-toolbar, & .reader-links, & .modal-actions":
      { flexWrap: "wrap", gap: 12 },
    "& .form-grid": {
      gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
    },
    "& .filter-workspace": {
      gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
    },
    "& .filter-item.filter-search": { gridColumn: "auto" },
    "& .table-scroll, & .sheet-scroll": {
      maxWidth: "100%",
      overflowX: "auto",
    },
  },
  "@container workspace (max-width: 800px)": {
    ".responsive-workspace .ux-home-columns, .responsive-workspace .edital-filter-grid":
      { gridTemplateColumns: "minmax(0, 1fr)" },
    ".responsive-workspace .mini-metric-grid, .responsive-workspace .question-stat-grid, .responsive-workspace .ux-home-summary":
      { gridTemplateColumns: "repeat(2, minmax(0, 1fr))" },
    ".responsive-workspace .review-item, .responsive-workspace .mock-row": {
      flexWrap: "wrap",
      gap: 12,
    },
    ".responsive-workspace .review-item-main, .responsive-workspace .mock-main":
      { flex: "1 1 220px", minWidth: 0 },
  },
  "@media (max-width:599px)": {
    ".responsive-workspace .page-header": { marginBottom: 20 },
    ".responsive-workspace .page-header h1": { fontSize: 28, lineHeight: 1.2 },
    ".responsive-workspace .section-toolbar, .responsive-workspace .n55-toolbar":
      { alignItems: "stretch", flexDirection: "column" },
    ".responsive-workspace .toolbar-buttons > button": { flex: "1 1 140px" },
    ".responsive-workspace .form-grid, .responsive-workspace .filter-workspace, .responsive-workspace .edital-filter-grid, .responsive-workspace .ux-extra-filter-grid":
      { gridTemplateColumns: "minmax(0, 1fr)" },
    ".responsive-workspace .filter-item.filter-search": { gridColumn: "auto" },
    ".responsive-workspace .ux-home-focus": { padding: 16 },
    ".responsive-workspace .ux-home-focus h2": {
      fontSize: 24,
      overflowWrap: "anywhere",
    },
    ".responsive-workspace .ux-home-panel": { padding: 14 },
    ".responsive-workspace .ux-home-panel-head": { flexWrap: "wrap", gap: 8 },
    ".responsive-workspace .mini-metric-grid, .responsive-workspace .question-stat-grid":
      { gridTemplateColumns: "minmax(0, 1fr)" },
    ".responsive-workspace .n55-calendar-head": { padding: 12, gap: 12 },
    ".responsive-workspace .n55-date-nav": {
      display: "grid",
      gridTemplateColumns: "44px minmax(0, 1fr) 44px",
      width: "100%",
      gap: 2,
    },
    ".responsive-workspace .n55-date-nav > strong": {
      minWidth: 0,
      fontSize: 13,
    },
    ".responsive-workspace .n55-date-nav > button:last-child": {
      gridColumn: "1 / -1",
      justifySelf: "center",
    },
    ".responsive-workspace .n55-area": { width: "100%" },
    ".responsive-workspace .n55-area .MuiAutocomplete-root": {
      flex: 1,
      width: "auto",
    },
    ".responsive-workspace .n55-month-grid": {
      minWidth: 0,
      padding: 6,
      gap: 3,
      gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
    },
    ".responsive-workspace .n55-month-day": {
      minWidth: 0,
      minHeight: 76,
      padding: "8px 2px",
      borderRadius: 6,
    },
    ".responsive-workspace .n55-month-top": {
      flexDirection: "column",
      alignItems: "center",
      gap: 4,
    },
    ".responsive-workspace .n55-month-top small": { fontSize: 9 },
    ".responsive-workspace .n55-month-text": { display: "none" },
    ".responsive-workspace .n55-weekday": { fontSize: 11, padding: "8px 0" },
    ".responsive-workspace .mock-main": { flexBasis: "100%" },
    ".responsive-workspace .review-item-main": {
      minWidth: 0,
      flexBasis: "calc(100% - 60px)",
    },
    ".responsive-workspace .review-item > button": { width: "100%" },
    ".responsive-workspace .vault-grid, .responsive-workspace .note-grid, .responsive-workspace .maintenance-grid, .responsive-workspace .nimbo-collection-grid":
      { gridTemplateColumns: "minmax(0, 1fr)" },
    ".MuiDialog-root .form-grid": { gridTemplateColumns: "minmax(0, 1fr)" },
    ".MuiDialog-root .modal-actions, .MuiDialogActions-root": {
      flexWrap: "wrap",
      gap: 8,
    },
    ".MuiDialog-root .modal-actions > button": { flex: "1 1 150px" },
    ".ux-v54 .ux-command-dialog": { maxHeight: "85dvh", overflowY: "auto" },
    ".ux-v54 .ux-command-backdrop": { paddingTop: 16 },
  },
};
