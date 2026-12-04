/** One breakpoint for the drawer, workspace and floating controls. */
export const mobileNavigationQuery = "(max-width:1023px)";
export const desktopNavigationQuery = "@media (min-width:1024px)";
export const sidebarWidths = { compact: 76, medium: 220, wide: 244 };

export function workspaceLayout(collapsed) {
  return {
    width: "100%",
    minWidth: 0,
    "--sidebar-width": "0px",
    [desktopNavigationQuery]: {
      "--sidebar-width": `${collapsed ? sidebarWidths.compact : sidebarWidths.medium}px`,
    },
    "@media (min-width:1261px)": {
      "--sidebar-width": `${collapsed ? sidebarWidths.compact : sidebarWidths.wide}px`,
    },
  };
}
