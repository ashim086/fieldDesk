import { apiClient } from "@/lib/api-client";
import {
  getTickets,
  getAgentPerformanceData,
  getUsers,
  getOrganizations,
} from "@/services/storage";
import { delay } from "@/services/delay";
import { filterByOrg } from "@/lib/organization-filter";
import type { OrgScope } from "@/lib/organization-filter";
import type {
  TicketStats,
  TrendDataPoint,
  AgentPerformance,
  OrgBreakdown,
  AvgResolutionByPriority,
} from "@/data/analytics";
import type { Ticket } from "@/types/ticket";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function computeStats(tickets: Ticket[]): TicketStats {
  return {
    total: tickets.length,
    open: tickets.filter((t) => t.status === "open").length,
    inProgress: tickets.filter((t) => t.status === "in_progress").length,
    resolved: tickets.filter((t) => t.status === "resolved").length,
    closed: tickets.filter((t) => t.status === "closed").length,
    critical: tickets.filter((t) => t.priority === "critical").length,
    high: tickets.filter((t) => t.priority === "high").length,
    medium: tickets.filter((t) => t.priority === "medium").length,
    low: tickets.filter((t) => t.priority === "low").length,
  };
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function formatTrendLabel(date: Date): string {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function isResolved(ticket: Ticket): boolean {
  return ticket.status === "resolved" || ticket.status === "closed";
}

export async function fetchTicketStats(
  scope: OrgScope
): Promise<TicketStats> {
  try {
    const orgParam = scope.organizationId ? `?organizationId=${scope.organizationId}` : "";
    return await apiClient.get<TicketStats>(`/analytics/stats${orgParam}`);
  } catch {
    await delay(400);
    const tickets = filterByOrg(getTickets(), scope);
    return computeStats(tickets);
  }
}

export async function fetchTrendData(
  scope: OrgScope
): Promise<TrendDataPoint[]> {
  try {
    const orgParam = scope.organizationId ? `?organizationId=${scope.organizationId}` : "";
    return await apiClient.get<TrendDataPoint[]>(`/analytics/trends${orgParam}`);
  } catch {
    await delay(300);
    const tickets = filterByOrg(getTickets(), scope);
    if (tickets.length === 0) return [];

    const latestTime = Math.max(
      ...tickets.map((ticket) => new Date(ticket.createdAt).getTime())
    );
    const latestDay = startOfDay(new Date(latestTime));
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(latestDay.getTime() - (6 - index) * MS_PER_DAY);
      return {
        date,
        key: date.toISOString().slice(0, 10),
      };
    });

    return days.map((day) => ({
      date: formatTrendLabel(day.date),
      created: tickets.filter(
        (ticket) => ticket.createdAt.slice(0, 10) === day.key
      ).length,
      resolved: tickets.filter(
        (ticket) =>
          isResolved(ticket) && ticket.updatedAt.slice(0, 10) === day.key
      ).length,
    }));
  }
}

export async function fetchAgentPerformance(
  scope: OrgScope
): Promise<AgentPerformance[]> {
  try {
    const orgParam = scope.organizationId ? `?organizationId=${scope.organizationId}` : "";
    return await apiClient.get<AgentPerformance[]>(`/analytics/agent-performance${orgParam}`);
  } catch {
    await delay(300);
    const allPerformance = getAgentPerformanceData();
    const agents = filterByOrg(
      getUsers().filter((u) => u.role === "agent"),
      scope
    );
    return allPerformance.filter((ap) =>
      agents.some((a) => a.id === ap.userId)
    );
  }
}

export async function fetchStatusDistribution(
  scope: OrgScope
): Promise<{ name: string; value: number; color: string }[]> {
  try {
    const orgParam = scope.organizationId ? `?organizationId=${scope.organizationId}` : "";
    return await apiClient.get<{ name: string; value: number; color: string }[]>(
      `/analytics/distribution${orgParam}`
    );
  } catch {
    await delay(300);
    const stats = await fetchTicketStats(scope);
    return [
      { name: "Open", value: stats.open, color: "hsl(var(--chart-1))" },
      {
        name: "In Progress",
        value: stats.inProgress,
        color: "hsl(var(--chart-2))",
      },
      { name: "Resolved", value: stats.resolved, color: "hsl(var(--chart-3))" },
      { name: "Closed", value: stats.closed, color: "hsl(var(--chart-4))" },
    ];
  }
}

export async function fetchOrgBreakdown(
  scope: OrgScope
): Promise<OrgBreakdown[]> {
  try {
    const orgParam = scope.organizationId ? `?organizationId=${scope.organizationId}` : "";
    return await apiClient.get<OrgBreakdown[]>(`/analytics/org-breakdown${orgParam}`);
  } catch {
    await delay(200);
    const tickets = filterByOrg(getTickets(), scope);
    const organizations = getOrganizations();
    return organizations
      .filter((organization) =>
        scope.isPlatformScope && !scope.organizationId
          ? true
          : organization.id === scope.organizationId
      )
      .map((organization) => ({
        orgName: organization.name,
        count: tickets.filter((ticket) => ticket.organizationId === organization.id)
          .length,
      }))
      .filter((item) => item.count > 0);
  }
}

export async function fetchAvgResolutionByPriority(
  scope: OrgScope
): Promise<AvgResolutionByPriority[]> {
  try {
    const orgParam = scope.organizationId ? `?organizationId=${scope.organizationId}` : "";
    return await apiClient.get<AvgResolutionByPriority[]>(
      `/analytics/avg-resolution${orgParam}`
    );
  } catch {
    await delay(200);
    const tickets = filterByOrg(getTickets(), scope).filter(isResolved);
    return [
      { key: "critical", label: "Critical" },
      { key: "high", label: "High" },
      { key: "medium", label: "Medium" },
      { key: "low", label: "Low" },
    ].map(({ key, label }) => {
      const priorityTickets = tickets.filter((ticket) => ticket.priority === key);
      const totalHours = priorityTickets.reduce((sum, ticket) => {
        const created = new Date(ticket.createdAt).getTime();
        const updated = new Date(ticket.updatedAt).getTime();
        return sum + Math.max(0, updated - created) / (60 * 60 * 1000);
      }, 0);
      return {
        priority: label,
        hours:
          priorityTickets.length > 0
            ? Math.round(totalHours / priorityTickets.length)
            : 0,
      };
    });
  }
}

export async function fetchRecentActivity(
  scope: OrgScope
): Promise<Ticket[]> {
  try {
    const orgParam = scope.organizationId ? `?organizationId=${scope.organizationId}` : "";
    return await apiClient.get<Ticket[]>(`/analytics/recent${orgParam}`);
  } catch {
    await delay(300);
    const tickets = filterByOrg(getTickets(), scope);
    return tickets
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      )
      .slice(0, 8);
  }
}
