import { apiClient } from "@/lib/api-client";
import {
  getUsers,
  getUsersCursor,
  createUser,
  updateUser,
  deleteUser,
} from "@/services/storage";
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
  try {
    const orgParam = scope.organizationId ? `&organizationId=${scope.organizationId}` : "";
    return await apiClient.get<CursorPage<User>>(
      `/staff?cursor=${cursor}&limit=${limit}${orgParam}`
    );
  } catch {
    await delay(300);
    const users = getUsers().filter((u) => u.organizationId !== null);
    const scoped = filterByOrg(users, scope);
    return getUsersCursor(cursor, limit, scoped);
  }
}

export async function fetchAllStaff(): Promise<User[]> {
  try {
    return await apiClient.get<User[]>("/staff/all");
  } catch {
    await delay(300);
    return getUsers().filter((u) => u.organizationId !== null);
  }
}

export async function createStaffMember(
  data: Omit<User, "id" | "createdAt">,
  scope: OrgScope
): Promise<User> {
  const orgId = scope.isPlatformScope ? data.organizationId : scope.enforce();
  if (!orgId) {
    throw new Error("Organization is required");
  }
  try {
    return await apiClient.post<User>("/staff", { ...data, organizationId: orgId });
  } catch {
    await delay(500);
    return createUser({ ...data, organizationId: orgId });
  }
}

export async function editStaffMember(
  id: string,
  updates: Partial<Omit<User, "id" | "createdAt">>,
  scope: OrgScope
): Promise<User | null> {
  try {
    return await apiClient.put<User>(`/staff/${id}`, updates);
  } catch {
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
}

export async function removeStaffMember(
  id: string,
  scope: OrgScope
): Promise<boolean> {
  try {
    await apiClient.delete(`/staff/${id}`);
    return true;
  } catch {
    await delay(300);
    const user = getUsers().find((u) => u.id === id);
    if (!user || filterByOrg([user], scope).length === 0) return false;
    return deleteUser(id);
  }
}
