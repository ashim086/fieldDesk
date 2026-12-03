import { apiClient } from "@/lib/api-client";
import type { PermissionMap, Permission } from "@/types/permission";
import type { Role } from "@/types/user";

export function fetchPermissions(): Promise<PermissionMap> {
  return apiClient.get<PermissionMap>("/permissions");
}

export function savePermissions(map: PermissionMap): Promise<PermissionMap> {
  return apiClient.put<PermissionMap>("/permissions", map);
}

export function toggleRolePermission(
  role: Role,
  permission: Permission,
  _currentMap: PermissionMap
): Promise<PermissionMap> {
  return apiClient.patch<PermissionMap>("/permissions/toggle", {
    role,
    permission,
  });
}

export function resetPermissions(): Promise<PermissionMap> {
  return apiClient.post<PermissionMap>("/permissions/reset");
}
