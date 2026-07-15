import type { Role } from "@/types/user";
import type { Permission, PermissionMap } from "@/types/permission";

export function can(
  role: Role,
  permission: Permission,
  permissionMap: PermissionMap
): boolean {
  const rolePermissions = permissionMap[role];
  if (!rolePermissions) return false;
  return rolePermissions.includes(permission);
}

export function canAny(
  role: Role,
  permissions: Permission[],
  permissionMap: PermissionMap
): boolean {
  return permissions.some((p) => can(role, p, permissionMap));
}

export function canAll(
  role: Role,
  permissions: Permission[],
  permissionMap: PermissionMap
): boolean {
  return permissions.every((p) => can(role, p, permissionMap));
}

export function filterPermissionsByRole(
  role: Role,
  allPermissions: Permission[],
  permissionMap: PermissionMap
): Permission[] {
  return allPermissions.filter((p) => can(role, p, permissionMap));
}
