"use client";

import { useEffect, type ReactNode } from "react";
import { useSessionStore } from "@/store/session-store";
import { useOrganizationStore } from "@/store/organization-store";
import { usePermissionStore } from "@/store/permission-store";
import { getPermissions, getOrganizations } from "@/services/storage";
import { isPlatformRole } from "@/lib/organization-filter";

export function SessionProvider({ children }: { children: ReactNode }) {
  const currentUser = useSessionStore((s) => s.currentUser);
  const setAvailableOrganizations = useOrganizationStore(
    (s) => s.setAvailableOrganizations
  );
  const setActiveOrganization = useOrganizationStore(
    (s) => s.setActiveOrganization
  );
  const setPermissionMap = usePermissionStore((s) => s.setPermissionMap);

  useEffect(() => {
    if (!currentUser) return;
    const orgs = getOrganizations();
    const availableOrgs = !isPlatformRole(currentUser.role)
      ? orgs.filter((o) => o.id === currentUser.organizationId)
      : orgs;
    setAvailableOrganizations(availableOrgs);
    const userOrg = orgs.find((o) => o.id === currentUser.organizationId);
    setActiveOrganization(userOrg ?? null);
    const perms = getPermissions();
    setPermissionMap(perms);
  }, [currentUser, setAvailableOrganizations, setActiveOrganization, setPermissionMap]);

  return <>{children}</>;
}
