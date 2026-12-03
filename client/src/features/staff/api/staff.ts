import { apiClient } from "@/lib/api-client";
import type { OrgScope } from "@/lib/organization-filter";
import type { User } from "@/types/user";
import type { CursorPage } from "@/types/common";

export type CreateStaffInput = Omit<User, "id" | "createdAt"> & {
  password: string;
};

export type UpdateStaffInput = Partial<Omit<User, "id" | "createdAt">> & {
  password?: string;
};

export async function fetchStaffPage(
  scope: OrgScope,
  cursor: number,
  limit: number
): Promise<CursorPage<User>> {
  const params = new URLSearchParams({
    cursor: String(cursor),
    limit: String(limit),
  });
  if (scope.organizationId) {
    params.append("organizationId", scope.organizationId);
  }

  return apiClient.get<CursorPage<User>>(`/staff?${params.toString()}`);
}

export async function fetchAllStaff(
  organizationId?: string | null
): Promise<User[]> {
  const query = organizationId
    ? `?organizationId=${encodeURIComponent(organizationId)}`
    : "";
  return apiClient.get<User[]>(`/staff/all${query}`);
}

export async function createStaffMember(
  data: CreateStaffInput,
  scope: OrgScope
): Promise<User> {
  const orgId = scope.isPlatformScope
    ? data.organizationId
    : scope.enforce();
  if (!orgId) {
    throw new Error("Organization is required");
  }

  return apiClient.post<User>("/staff", {
    ...data,
    organizationId: orgId,
  });
}

export async function editStaffMember(
  id: string,
  updates: UpdateStaffInput,
  _scope: OrgScope
): Promise<User | null> {
  return apiClient.put<User>(`/staff/${id}`, updates);
}

export async function removeStaffMember(
  id: string,
  _scope: OrgScope
): Promise<boolean> {
  await apiClient.delete(`/staff/${id}`);
  return true;
}
