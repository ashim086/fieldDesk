import { usePermissionStore } from "@/store/permission-store";
import { useSession } from "./use-session";
import type { Permission } from "@/types/permission";

export function usePermission() {
  const { role } = useSession();
  const permissionMap = usePermissionStore((s) => s.permissionMap);
  const can = usePermissionStore((s) => s.can);

  function hasPermission(permission: Permission): boolean {
    if (!role) return false;
    return can(role, permission);
  }

  function hasAnyPermission(permissions: Permission[]): boolean {
    return permissions.some((p) => hasPermission(p));
  }

  function hasAllPermissions(permissions: Permission[]): boolean {
    return permissions.every((p) => hasPermission(p));
  }

  return {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    role,
    permissionMap,
  };
}
