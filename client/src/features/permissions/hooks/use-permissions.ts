"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchPermissions,
  savePermissions,
  toggleRolePermission,
  resetPermissions,
} from "../api/permissions";
import { usePermissionStore } from "@/store/permission-store";
import type { PermissionMap, Permission } from "@/types/permission";
import type { Role } from "@/types/user";

export function usePermissions() {
  const setPermissionMap = usePermissionStore((s) => s.setPermissionMap);

  return useQuery({
    queryKey: ["permissions"],
    queryFn: async () => {
      const map = await fetchPermissions();
      setPermissionMap(map);
      return map;
    },
    staleTime: Infinity,
  });
}

export function useUpdatePermissions() {
  const setPermissionMap = usePermissionStore((s) => s.setPermissionMap);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (map: PermissionMap) => {
      const updated = await savePermissions(map);
      setPermissionMap(updated);
      return updated;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["permissions"] });
    },
  });
}

export function useTogglePermission() {
  const setPermissionMap = usePermissionStore((s) => s.setPermissionMap);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      role,
      permission,
      currentMap,
    }: {
      role: Role;
      permission: Permission;
      currentMap: PermissionMap;
    }) => {
      const updated = await toggleRolePermission(role, permission, currentMap);
      setPermissionMap(updated);
      return updated;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["permissions"] });
    },
  });
}

export function useResetPermissions() {
  const setPermissionMap = usePermissionStore((s) => s.setPermissionMap);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const map = await resetPermissions();
      setPermissionMap(map);
      return map;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["permissions"] });
    },
  });
}
