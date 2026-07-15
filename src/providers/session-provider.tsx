"use client";

import { useEffect, type ReactNode } from "react";
import { useSessionStore } from "@/store/session-store";
import { useOrganizationStore } from "@/store/organization-store";
import { usePermissionStore } from "@/store/permission-store";
import { getPermissions, getOrganizations, getUsers } from "@/services/storage";
import { delay } from "@/services/delay";
import { isPlatformRole } from "@/lib/organization-filter";

const DEFAULT_USER_ID = "user-sa";

export function SessionProvider({ children }: { children: ReactNode }) {
  const login = useSessionStore((s) => s.login);
  const setAvailableOrganizations = useOrganizationStore(
    (s) => s.setAvailableOrganizations
  );
  const setActiveOrganization = useOrganizationStore(
    (s) => s.setActiveOrganization
  );
  const setPermissionMap = usePermissionStore((s) => s.setPermissionMap);

  useEffect(() => {
    async function init() {
      await delay(200);
      const users = getUsers();
      const defaultUser = users.find((u) => u.id === DEFAULT_USER_ID);
      if (defaultUser) {
        login(defaultUser);
      }
      const orgs = getOrganizations();
      const availableOrgs = defaultUser?.role && !isPlatformRole(defaultUser.role)
        ? orgs.filter((o) => o.id === defaultUser.organizationId)
        : orgs;
      setAvailableOrganizations(availableOrgs);
      const userOrg = orgs.find((o) => o.id === defaultUser?.organizationId);
      if (userOrg) {
        setActiveOrganization(userOrg);
      } else {
        setActiveOrganization(null);
      }
      const perms = getPermissions();
      setPermissionMap(perms);
    }
    init();
  }, [login, setAvailableOrganizations, setActiveOrganization, setPermissionMap]);

  return <>{children}</>;
}
