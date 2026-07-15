import {
  getTickets,
  getTicketById,
  getTicketsCursor,
  createTicket,
  updateTicket,
  deleteTicket,
} from "@/features/tickets/services";
import { delay } from "@/services/delay";
import { filterByOrg } from "@/lib/organization-filter";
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
  await delay(400);
  let tickets = filterByOrg(getTickets(), scope);

  if (filters?.status) {
    tickets = tickets.filter((t) => t.status === filters.status);
  }
  if (filters?.priority) {
    tickets = tickets.filter((t) => t.priority === filters.priority);
  }
  if (filters?.assigneeId) {
    tickets = tickets.filter((t) => t.assigneeId === filters.assigneeId);
  }

  return getTicketsCursor(cursor, limit, tickets);
}

export async function fetchTicketById(
  id: string,
  scope: OrgScope
): Promise<Ticket | null> {
  await delay(200);
  const ticket = getTicketById(id);
  if (!ticket) return null;
  const scoped = filterByOrg([ticket], scope);
  return scoped.length > 0 ? scoped[0] : null;
}

export async function createNewTicket(
  data: Omit<Ticket, "id" | "createdAt" | "updatedAt">,
  scope: OrgScope
): Promise<Ticket> {
  await delay(500);
  const orgId = data.organizationId || scope.enforce();
  return createTicket({ ...data, organizationId: orgId });
}

export async function editTicket(
  id: string,
  updates: Partial<Omit<Ticket, "id" | "createdAt">>,
  scope: OrgScope
): Promise<Ticket | null> {
  await delay(400);
  const ticket = getTicketById(id);
  if (!ticket) return null;
  const scoped = filterByOrg([ticket], scope);
  if (scoped.length === 0) return null;
  return updateTicket(id, updates) ?? null;
}

export async function removeTicket(
  id: string,
  scope: OrgScope
): Promise<boolean> {
  await delay(300);
  const ticket = getTicketById(id);
  if (!ticket) return false;
  const scoped = filterByOrg([ticket], scope);
  if (scoped.length === 0) return false;
  return deleteTicket(id);
}
