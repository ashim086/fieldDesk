import { apiClient } from "@/lib/api-client";
import type { OrgScope } from "@/lib/organization-filter";
import type { Ticket } from "@/features/tickets/types";
import type { CursorPage } from "@/types/common";

export async function fetchTicketsPage(
  scope: OrgScope,
  cursor: number,
  limit: number,
  filters?: {
    status?: string;
    priority?: string;
    assigneeId?: string;
  }
): Promise<CursorPage<Ticket>> {
  const params = new URLSearchParams({
    cursor: String(cursor),
    limit: String(limit),
  });

  if (scope.organizationId) {
    params.append("organizationId", scope.organizationId);
  }
  if (filters?.status) params.append("status", filters.status);
  if (filters?.priority) params.append("priority", filters.priority);
  if (filters?.assigneeId) params.append("assigneeId", filters.assigneeId);

  return apiClient.get<CursorPage<Ticket>>(`/tickets?${params.toString()}`);
}

export async function fetchTicketById(
  id: string,
  _scope: OrgScope
): Promise<Ticket | null> {
  return apiClient.get<Ticket>(`/tickets/${id}`);
}

export async function createNewTicket(
  data: Omit<Ticket, "id" | "createdAt" | "updatedAt">,
  scope: OrgScope
): Promise<Ticket> {
  const orgId = data.organizationId || scope.enforce();
  return apiClient.post<Ticket>("/tickets", {
    ...data,
    organizationId: orgId,
  });
}

export async function editTicket(
  id: string,
  updates: Partial<Omit<Ticket, "id" | "createdAt">>,
  _scope: OrgScope
): Promise<Ticket | null> {
  return apiClient.put<Ticket>(`/tickets/${id}`, updates);
}

export async function removeTicket(
  id: string,
  _scope: OrgScope
): Promise<boolean> {
  await apiClient.delete(`/tickets/${id}`);
  return true;
}
