import {
  getPermissions,
  updatePermissions,
  resetAllPermissions,
} from "@/services/storage";
import { delay } from "@/services/delay";
import type { PermissionMap, Permission } from "@/types/permission";
import type { Role } from "@/types/user";

export async function fetchPermissions(): Promise<PermissionMap> {
  await delay(200);
  return getPermissions();
}

export async function savePermissions(
  map: PermissionMap
): Promise<PermissionMap> {
  await delay(300);
  updatePermissions(map);
  return getPermissions();
}

export async function toggleRolePermission(
  role: Role,
  permission: Permission,
  currentMap: PermissionMap
): Promise<PermissionMap> {
  await delay(200);
  const updated = { ...currentMap };
  const rolePerms = [...(updated[role] || [])];
  const index = rolePerms.indexOf(permission);
  if (index === -1) {
    rolePerms.push(permission);
  } else {
    rolePerms.splice(index, 1);
  }
  updated[role] = rolePerms;
  updatePermissions(updated);
  return getPermissions();
}

export async function resetPermissions(): Promise<PermissionMap> {
  await delay(300);
  resetAllPermissions();
  return getPermissions();
}
