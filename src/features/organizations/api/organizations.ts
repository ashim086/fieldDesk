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
  await delay(300);
  const organizations = getOrganizations();
  if (scope.isPlatformScope) return organizations;
  if (!scope.organizationId) return [];
  return organizations.filter((org) => org.id === scope.organizationId);
}

export async function fetchOrganizationById(
  id: string,
  scope: OrgScope
): Promise<Organization | null> {
  await delay(200);
  if (!canAccessOrganization(id, scope)) return null;
  return getOrganizationById(id) ?? null;
}

export async function fetchOrganizationBySlug(
  slug: string,
  scope: OrgScope
): Promise<Organization | null> {
  await delay(200);
  const org = getOrganizationBySlug(slug);
  if (!org || !canAccessOrganization(org.id, scope)) return null;
  return org;
}

export async function createNewOrganization(
  data: OrganizationInput,
  scope: OrgScope
): Promise<Organization> {
  await delay(400);
  if (!isPlatformRole(scope.role)) {
    throw new Error("Only platform users can create organizations");
  }
  return createOrganization(data);
}

export async function editOrganization(
  id: string,
  data: OrganizationInput,
  scope: OrgScope
): Promise<Organization | null> {
  await delay(400);
  if (!canAccessOrganization(id, scope) || !isPlatformRole(scope.role)) return null;
  return updateOrganization(id, data) ?? null;
}

export async function softArchiveOrganization(
  id: string,
  scope: OrgScope
): Promise<Organization | null> {
  await delay(300);
  if (!canAccessOrganization(id, scope) || !isPlatformRole(scope.role)) return null;
  return archiveOrganization(id) ?? null;
}
