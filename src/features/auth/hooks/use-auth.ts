"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getAvailableUsers, authenticateUser } from "../api/auth";
import { useSessionStore } from "@/store/session-store";
import { usePermissionStore } from "@/store/permission-store";
import { useOrganizationStore } from "@/store/organization-store";
import { getPermissions, getOrganizations } from "@/services/storage";
import { isPlatformRole } from "@/lib/organization-filter";

export function useUsers() {
  return useQuery({
    queryKey: ["users"],
    queryFn: getAvailableUsers,
    staleTime: Infinity,
  });
}

export function useLogin() {
  const login = useSessionStore((s) => s.login);
  const setPermissionMap = usePermissionStore((s) => s.setPermissionMap);
  const setAvailableOrganizations = useOrganizationStore(
    (s) => s.setAvailableOrganizations
  );
  const queryClient = useQueryClient();

  const setActiveOrganization = useOrganizationStore(
    (s) => s.setActiveOrganization
  );

  return useMutation({
    mutationFn: authenticateUser,
    onSuccess: (result) => {
      if ("user" in result) {
        login(result.user);
        const perms = getPermissions();
        setPermissionMap(perms);
        const orgs = getOrganizations();
        const availableOrgs = isPlatformRole(result.user.role)
          ? orgs
          : orgs.filter((o) => o.id === result.user.organizationId);
        setAvailableOrganizations(availableOrgs);
        const userOrg = orgs.find((o) => o.id === result.user.organizationId);
        if (userOrg) {
          setActiveOrganization(userOrg);
        } else {
          setActiveOrganization(null);
        }
        queryClient.invalidateQueries();
      }
    },
  });
}
