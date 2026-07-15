import { useOrganizationStore } from "@/store/organization-store";
import { useSession } from "./use-session";
import { createOrgScope } from "@/lib/organization-filter";
import type { OrgScope } from "@/lib/organization-filter";

export function useOrganization() {
  const activeOrganization = useOrganizationStore((s) => s.activeOrganization);
  const availableOrganizations = useOrganizationStore(
    (s) => s.availableOrganizations
  );
  const setActiveOrganization = useOrganizationStore(
    (s) => s.setActiveOrganization
  );
  const { role, currentUser } = useSession();

  const scope: OrgScope = createOrgScope(
    activeOrganization?.id ?? null,
    role ?? "agent",
    currentUser?.id ?? null
  );

  return {
    activeOrganization,
    availableOrganizations,
    setActiveOrganization,
    scope,
  };
}
