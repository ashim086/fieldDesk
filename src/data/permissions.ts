import type { PermissionMap } from "@/types/permission";

export const defaultPermissions: PermissionMap = {
  super_admin: [
    "tickets:view",
    "tickets:create",
    "tickets:edit",
    "tickets:assign",
    "tickets:delete",
    "staff:view",
    "staff:manage",
    "organizations:view",
    "organizations:manage",
    "analytics:view",
    "permissions:view",
    "permissions:manage",
    "settings:view",
  ],
  auditor: [
    "tickets:view",
    "staff:view",
    "organizations:view",
    "analytics:view",
  ],
  org_admin: [
    "tickets:view",
    "tickets:create",
    "tickets:edit",
    "tickets:assign",
    "tickets:delete",
    "staff:view",
    "staff:manage",
    "analytics:view",
    "settings:view",
  ],
  team_lead: [
    "tickets:view",
    "tickets:create",
    "tickets:edit",
    "tickets:assign",
    "staff:view",
    "analytics:view",
  ],
  agent: [
    "tickets:view",
    "tickets:create",
  ],
};

export let permissions: PermissionMap = JSON.parse(
  JSON.stringify(defaultPermissions)
);

export function resetPermissions(): void {
  permissions = JSON.parse(JSON.stringify(defaultPermissions));
}
