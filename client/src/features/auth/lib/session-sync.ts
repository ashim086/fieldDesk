import { apiClient } from "@/lib/api-client";
import { isPlatformRole } from "@/lib/organization-filter";
import { useOrganizationStore } from "@/store/organization-store";
import { usePermissionStore } from "@/store/permission-store";
import { useSessionStore } from "@/store/session-store";
import type { PermissionMap } from "@/types/permission";
import type { Organization } from "@/types/organization";
import type { AuthSession } from "../api/auth";

export async function applySession(session: AuthSession): Promise<void> {
  useSessionStore.getState().login(session.user);
  usePermissionStore.getState().setPermissionMap(
    { [session.user.role]: session.permissions } as PermissionMap
  );

  const organizationStore = useOrganizationStore.getState();

  if (!isPlatformRole(session.user.role)) {
    const org = session.organization;
    organizationStore.setAvailableOrganizations(org ? [org] : []);
    organizationStore.setActiveOrganization(org);
    return;
  }

  organizationStore.setActiveOrganization(null);
  organizationStore.setAvailableOrganizations(
    session.organization ? [session.organization] : []
  );

  if (session.permissions.includes("organizations:view")) {
    try {
      const organizations =
        await apiClient.get<Organization[]>("/organizations");
      useOrganizationStore
        .getState()
        .setAvailableOrganizations(organizations);
    } catch {
      // Keep the session usable even if the organization list cannot load.
    }
  }
}

export function clearClientSession(): void {
  useSessionStore.getState().logout();
  usePermissionStore.getState().setPermissionMap({
    super_admin: [],
    auditor: [],
    org_admin: [],
    team_lead: [],
    agent: [],
  });
  useOrganizationStore.getState().setAvailableOrganizations([]);
  useOrganizationStore.getState().setActiveOrganization(null);
}
