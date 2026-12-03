import { apiClient } from "@/lib/api-client";
import { canAccessOrganization, isPlatformRole } from "@/lib/organization-filter";
import type { OrgScope } from "@/lib/organization-filter";
import type { Organization } from "@/types/organization";

export type OrganizationInput = Pick<Organization, "name" | "slug" | "description">;

export async function fetchOrganizations(
  scope: OrgScope
): Promise<Organization[]> {
  const orgs = await apiClient.get<Organization[]>("/organizations");
  if (scope.isPlatformScope && !scope.organizationId) return orgs;
  if (!scope.organizationId) return [];
  return orgs.filter((org) => org.id === scope.organizationId);
}

export async function fetchOrganizationById(
  id: string,
  scope: OrgScope
): Promise<Organization | null> {
  if (!canAccessOrganization(id, scope)) return null;
  return apiClient.get<Organization>(`/organizations/${id}`);
}

export async function fetchOrganizationBySlug(
  slug: string,
  scope: OrgScope
): Promise<Organization | null> {
  const org = await apiClient.get<Organization>(
    `/organizations/slug/${slug}`
  );
  if (!org || !canAccessOrganization(org.id, scope)) return null;
  return org;
}

export async function createNewOrganization(
  data: OrganizationInput,
  scope: OrgScope
): Promise<Organization> {
  if (!isPlatformRole(scope.role)) {
    throw new Error("Only platform users can create organizations");
  }
  return apiClient.post<Organization>("/organizations", data);
}

export async function editOrganization(
  id: string,
  data: OrganizationInput,
  scope: OrgScope
): Promise<Organization | null> {
  if (!canAccessOrganization(id, scope) || !isPlatformRole(scope.role)) {
    return null;
  }
  return apiClient.put<Organization>(`/organizations/${id}`, data);
}

export async function softArchiveOrganization(
  id: string,
  scope: OrgScope
): Promise<Organization | null> {
  if (!canAccessOrganization(id, scope) || !isPlatformRole(scope.role)) {
    return null;
  }
  return apiClient.delete<Organization>(`/organizations/${id}`);
}
