import type { Role } from "@/types/user";

export interface OrgScope {
  organizationId: string | null;
  isPlatformScope: boolean;
  currentUserId: string | null;
  role: Role;
  enforce(): string;
}

export function isPlatformRole(role: Role): boolean {
  return role === "super_admin" || role === "auditor";
}

export function createOrgScope(
  organizationId: string | null,
  role: Role,
  currentUserId: string | null = null
): OrgScope {
  const isPlatformScope = isPlatformRole(role);

  return {
    organizationId,
    isPlatformScope,
    currentUserId,
    role,
    enforce(): string {
      if (!organizationId) {
        throw new Error("No active organization selected");
      }
      return organizationId;
    },
  };
}

export function filterByOrg<T extends { organizationId: string | null }>(
  items: T[],
  scope: OrgScope
): T[] {
  const orgFiltered =
    scope.isPlatformScope && !scope.organizationId
      ? items
      : items.filter((item) => item.organizationId === scope.organizationId);

  if (scope.role !== "agent" || !scope.currentUserId) {
    return orgFiltered;
  }

  return orgFiltered.filter((item) => {
    if (!("assigneeId" in item)) return true;
    return item.assigneeId === scope.currentUserId;
  });
}

export function canAccessOrganization(
  organizationId: string,
  scope: OrgScope
): boolean {
  return scope.isPlatformScope || scope.organizationId === organizationId;
}
