import { organizations as seedOrganizations } from "@/data/organizations";
import { users as seedUsers } from "@/data/users";
import { tickets as seedTickets } from "@/data/tickets";
import { defaultPermissions } from "@/data/permissions";
import { agentPerformanceData } from "@/data/analytics";
import type { Organization } from "@/types/organization";
import type { User } from "@/types/user";
import type { Ticket } from "@/types/ticket";
import type { PermissionMap } from "@/types/permission";
import type { CursorPage } from "@/types/common";

let organizations: Organization[] = [...seedOrganizations];
let users: User[] = [...seedUsers];
let tickets: Ticket[] = [...seedTickets];
let permissionMap: PermissionMap = clonePermissions(defaultPermissions);

function clonePermissions(map: PermissionMap): PermissionMap {
  return Object.fromEntries(
    Object.entries(map).map(([role, permissions]) => [role, [...permissions]])
  ) as PermissionMap;
}

function withOrganizationCounts(organization: Organization): Organization {
  return {
    ...organization,
    memberCount: users.filter((user) => user.organizationId === organization.id).length,
    ticketCount: tickets.filter((ticket) => ticket.organizationId === organization.id).length,
  };
}

function activeOrganizationIds(): Set<string> {
  return new Set(organizations.filter((o) => o.isActive).map((o) => o.id));
}

export function getOrganizations(): Organization[] {
  return organizations.filter((o) => o.isActive).map(withOrganizationCounts);
}

export function getOrganizationById(id: string): Organization | undefined {
  const organization = organizations.find((o) => o.id === id && o.isActive);
  return organization ? withOrganizationCounts(organization) : undefined;
}

export function getOrganizationBySlug(slug: string): Organization | undefined {
  const organization = organizations.find((o) => o.slug === slug && o.isActive);
  return organization ? withOrganizationCounts(organization) : undefined;
}

export function createOrganization(
  organization: Omit<Organization, "id" | "createdAt" | "memberCount" | "ticketCount" | "isActive" | "archivedAt">
): Organization {
  const newOrganization: Organization = {
    ...organization,
    id: `org-${organization.slug}`,
    createdAt: new Date().toISOString(),
    isActive: true,
    archivedAt: null,
    memberCount: 0,
    ticketCount: 0,
  };
  organizations = [newOrganization, ...organizations];
  return newOrganization;
}

export function updateOrganization(
  id: string,
  updates: Partial<Pick<Organization, "name" | "slug" | "description">>
): Organization | undefined {
  const index = organizations.findIndex((o) => o.id === id && o.isActive);
  if (index === -1) return undefined;
  organizations[index] = { ...organizations[index], ...updates };
  return organizations[index];
}

export function archiveOrganization(id: string): Organization | undefined {
  const index = organizations.findIndex((o) => o.id === id && o.isActive);
  if (index === -1) return undefined;
  organizations[index] = {
    ...organizations[index],
    isActive: false,
    archivedAt: new Date().toISOString(),
  };
  return organizations[index];
}

export function getUsers(): User[] {
  const activeIds = activeOrganizationIds();
  return users.filter(
    (user) => user.organizationId === null || activeIds.has(user.organizationId)
  );
}

export function getUserById(id: string): User | undefined {
  return getUsers().find((u) => u.id === id);
}

export function getTickets(): Ticket[] {
  const activeIds = activeOrganizationIds();
  return tickets.filter((ticket) => activeIds.has(ticket.organizationId));
}

export function getTicketById(id: string): Ticket | undefined {
  return getTickets().find((t) => t.id === id);
}

export function getPermissions(): PermissionMap {
  return clonePermissions(permissionMap);
}

export function updatePermissions(map: PermissionMap): void {
  permissionMap = clonePermissions(map);
}

export function resetAllPermissions(): void {
  permissionMap = clonePermissions(defaultPermissions);
}

export function getAgentPerformanceData() {
  return agentPerformanceData;
}

export function createTicket(ticket: Omit<Ticket, "id" | "createdAt" | "updatedAt">): Ticket {
  const newTicket: Ticket = {
    ...ticket,
    id: `tkt-${String(tickets.length + 1).padStart(3, "0")}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  tickets = [newTicket, ...tickets];
  return newTicket;
}

export function updateTicket(
  id: string,
  updates: Partial<Omit<Ticket, "id" | "createdAt">>
): Ticket | undefined {
  const index = tickets.findIndex((t) => t.id === id);
  if (index === -1) return undefined;
  tickets[index] = {
    ...tickets[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  return tickets[index];
}

export function createUser(user: Omit<User, "id" | "createdAt">): User {
  const newUser: User = {
    ...user,
    id: `user-${String(users.length + 1).padStart(3, "0")}`,
    createdAt: new Date().toISOString(),
  };
  users = [...users, newUser];
  return newUser;
}

export function updateUser(
  id: string,
  updates: Partial<Omit<User, "id" | "createdAt">>
): User | undefined {
  const index = users.findIndex((u) => u.id === id);
  if (index === -1) return undefined;
  users[index] = { ...users[index], ...updates };
  return users[index];
}

export function deleteUser(id: string): boolean {
  const index = users.findIndex((u) => u.id === id);
  if (index === -1) return false;
  users = users.filter((u) => u.id !== id);
  return true;
}

export function deleteTicket(id: string): boolean {
  const index = tickets.findIndex((t) => t.id === id);
  if (index === -1) return false;
  tickets = tickets.filter((t) => t.id !== id);
  return true;
}

export function getTicketsCursor(
  cursor: number,
  limit: number,
  source?: Ticket[]
): CursorPage<Ticket> {
  const items = source ?? tickets;
  const sliced = items.slice(cursor, cursor + limit);
  return {
    data: sliced,
    nextCursor: cursor + limit < items.length ? cursor + limit : null,
    total: items.length,
  };
}

export function getUsersCursor(
  cursor: number,
  limit: number,
  source?: User[]
): CursorPage<User> {
  const items = source ?? users;
  const sliced = items.slice(cursor, cursor + limit);
  return {
    data: sliced,
    nextCursor: cursor + limit < items.length ? cursor + limit : null,
    total: items.length,
  };
}
