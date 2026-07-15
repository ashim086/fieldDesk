import { create } from "zustand";
import type { PermissionMap, Permission } from "@/types/permission";
import type { Role } from "@/types/user";
import { can as checkPermission } from "@/lib/permission-engine";

interface PermissionState {
  permissionMap: PermissionMap;
  setPermissionMap: (map: PermissionMap) => void;
  can: (role: Role, permission: Permission) => boolean;
}

export const usePermissionStore = create<PermissionState>((set, get) => ({
  permissionMap: {} as PermissionMap,
  setPermissionMap: (map) => set({ permissionMap: map }),
  can: (role, permission) => {
    return checkPermission(role, permission, get().permissionMap);
  },
}));
