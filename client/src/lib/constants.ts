export const NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard", permission: "analytics:view" as const },
  { label: "Tickets", href: "/tickets", permission: "tickets:view" as const },
  { label: "Organizations", href: "/organizations", permission: "organizations:view" as const },
  { label: "Staff", href: "/staff", permission: "staff:view" as const },
  { label: "Analytics", href: "/analytics", permission: "analytics:view" as const },
  { label: "Permissions", href: "/permissions", permission: "permissions:view" as const },
] as const;

export const APP_NAME = "FieldDesk";
