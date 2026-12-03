const ROLES = ["super_admin", "auditor", "org_admin", "team_lead", "agent"];
const PLATFORM_ROLES = ["super_admin", "auditor"];

const defaultPermissionsMap = {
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

function isPlatformRole(role) {
  return PLATFORM_ROLES.includes(role);
}

module.exports = {
  ROLES,
  PLATFORM_ROLES,
  defaultPermissionsMap,
  isPlatformRole,
};
