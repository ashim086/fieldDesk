import type { Role } from "./user";

export type Permission =
  | "tickets:view"
  | "tickets:create"
  | "tickets:edit"
  | "tickets:assign"
  | "tickets:delete"
  | "staff:view"
  | "staff:manage"
  | "organizations:view"
  | "organizations:manage"
  | "analytics:view"
  | "permissions:view"
  | "permissions:manage"
  | "settings:view";

export type PermissionGroup = {
  group: string;
  permissions: { key: Permission; label: string }[];
};

export type PermissionMap = Record<Role, Permission[]>;

export const ALL_PERMISSIONS: PermissionGroup[] = [
  {
    group: "Tickets",
    permissions: [
      { key: "tickets:view", label: "View Tickets" },
      { key: "tickets:create", label: "Create Tickets" },
      { key: "tickets:edit", label: "Edit Tickets" },
      { key: "tickets:assign", label: "Assign Tickets" },
      { key: "tickets:delete", label: "Delete Tickets" },
    ],
  },
  {
    group: "Staff",
    permissions: [
      { key: "staff:view", label: "View Staff" },
      { key: "staff:manage", label: "Manage Staff" },
    ],
  },
  {
    group: "Organizations",
    permissions: [
      { key: "organizations:view", label: "View Organizations" },
      { key: "organizations:manage", label: "Manage Organizations" },
    ],
  },
  {
    group: "Analytics",
    permissions: [
      { key: "analytics:view", label: "View Analytics" },
    ],
  },
  {
    group: "Permissions",
    permissions: [
      { key: "permissions:view", label: "View Permissions" },
      { key: "permissions:manage", label: "Manage Permissions" },
    ],
  },
  {
    group: "Settings",
    permissions: [
      { key: "settings:view", label: "View Settings" },
    ],
  },
];

export const ROLES: Role[] = [
  "super_admin",
  "auditor",
  "org_admin",
  "team_lead",
  "agent",
];

export const ROLE_LABELS: Record<Role, string> = {
  super_admin: "Super Admin",
  auditor: "Auditor",
  org_admin: "Org Admin",
  team_lead: "Team Lead",
  agent: "Agent",
};
