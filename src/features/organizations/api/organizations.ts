import { apiClient } from "@/lib/api-client";
import {
  archiveOrganization,
  createOrganization,
  getOrganizations,
  getOrganizationById,
  getOrganizationBySlug,
  updateOrganization,
} from "@/services/storage";
import { delay } from "@/services/delay";
import { canAccessOrganization, isPlatformRole } from "@/lib/organization-filter";
import type { OrgScope } from "@/lib/organization-filter";
import type { Organization } from "@/types/organization";

export type OrganizationInput = Pick<Organization, "name" | "slug" | "description">;

export async function fetchOrganizations(
  scope: OrgScope
): Promise<Organization[]> {
  try {
    const orgs = await apiClient.get<Organization[]>("/organizations");
    if (scope.isPlatformScope) return orgs;
    if (!scope.organizationId) return [];
    return orgs.filter((org) => org.id === scope.organizationId);
  } catch {
    await delay(300);
    const organizations = getOrganizations();
    if (scope.isPlatformScope) return organizations;
    if (!scope.organizationId) return [];
    return organizations.filter((org) => org.id === scope.organizationId);
  }
}

export async function fetchOrganizationById(
  id: string,
  scope: OrgScope
): Promise<Organization | null> {
  try {
    const org = await apiClient.get<Organization>(`/organizations/${id}`);
    if (!canAccessOrganization(id, scope)) return null;
    return org;
  } catch {
    await delay(200);
    if (!canAccessOrganization(id, scope)) return null;
    return getOrganizationById(id) ?? null;
  }
}

export async function fetchOrganizationBySlug(
  slug: string,
  scope: OrgScope
): Promise<Organization | null> {
  try {
    const org = await apiClient.get<Organization>(`/organizations/slug/${slug}`);
    if (!org || !canAccessOrganization(org.id, scope)) return null;
    return org;
  } catch {
    await delay(200);
    const org = getOrganizationBySlug(slug);
    if (!org || !canAccessOrganization(org.id, scope)) return null;
    return org;
  }
}

export async function createNewOrganization(
  data: OrganizationInput,
  scope: OrgScope
): Promise<Organization> {
  if (!isPlatformRole(scope.role)) {
    throw new Error("Only platform users can create organizations");
  }
  try {
    return await apiClient.post<Organization>("/organizations", data);
  } catch {
    await delay(400);
    return createOrganization(data);
  }
}

export async function editOrganization(
  id: string,
  data: OrganizationInput,
  scope: OrgScope
): Promise<Organization | null> {
  if (!canAccessOrganization(id, scope) || !isPlatformRole(scope.role)) return null;
  try {
    return await apiClient.put<Organization>(`/organizations/${id}`, data);
  } catch {
    await delay(400);
    return updateOrganization(id, data) ?? null;
  }
}

export async function softArchiveOrganization(
  id: string,
  scope: OrgScope
): Promise<Organization | null> {
  if (!canAccessOrganization(id, scope) || !isPlatformRole(scope.role)) return null;
  try {
    return await apiClient.delete<Organization>(`/organizations/${id}`);
  } catch {
    await delay(300);
    return archiveOrganization(id) ?? null;
  }
}
