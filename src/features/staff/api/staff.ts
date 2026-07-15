import { getUsers, getUsersCursor, createUser, updateUser, deleteUser } from "@/services/storage";
import { delay } from "@/services/delay";
import { filterByOrg } from "@/lib/organization-filter";
import type { OrgScope } from "@/lib/organization-filter";
import type { User } from "@/types/user";
import type { CursorPage } from "@/types/common";

export async function fetchStaffPage(
  scope: OrgScope,
  cursor: number,
  limit: number
): Promise<CursorPage<User>> {
  await delay(300);
  const users = getUsers().filter((u) => u.organizationId !== null);
  const scoped = filterByOrg(users, scope);
  return getUsersCursor(cursor, limit, scoped);
}

export async function fetchAllStaff(): Promise<User[]> {
  await delay(300);
  return getUsers().filter((u) => u.organizationId !== null);
}

export async function createStaffMember(
  data: Omit<User, "id" | "createdAt">,
  scope: OrgScope
): Promise<User> {
  await delay(500);
  const orgId = scope.isPlatformScope ? data.organizationId : scope.enforce();
  if (!orgId) {
    throw new Error("Organization is required");
  }
  return createUser({ ...data, organizationId: orgId });
}

export async function editStaffMember(
  id: string,
  updates: Partial<Omit<User, "id" | "createdAt">>,
  scope: OrgScope
): Promise<User | null> {
  await delay(400);
  const user = getUsers().find((u) => u.id === id);
  if (!user || filterByOrg([user], scope).length === 0) return null;
  if (
    updates.organizationId &&
    !scope.isPlatformScope &&
    updates.organizationId !== scope.organizationId
  ) {
    return null;
  }
  return updateUser(id, updates) ?? null;
}

export async function removeStaffMember(
  id: string,
  scope: OrgScope
): Promise<boolean> {
  await delay(300);
  const user = getUsers().find((u) => u.id === id);
  if (!user || filterByOrg([user], scope).length === 0) return false;
  return deleteUser(id);
}
