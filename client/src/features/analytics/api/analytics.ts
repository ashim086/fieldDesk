import { apiClient } from "@/lib/api-client";
import type { OrgScope } from "@/lib/organization-filter";
import type {
  TicketStats,
  TrendDataPoint,
  AgentPerformance,
  OrgBreakdown,
  AvgResolutionByPriority,
} from "@/data/analytics";
import type { Ticket } from "@/types/ticket";

function orgQuery(scope: OrgScope): string {
  return scope.organizationId
    ? `?organizationId=${encodeURIComponent(scope.organizationId)}`
    : "";
}

export function fetchTicketStats(scope: OrgScope): Promise<TicketStats> {
  return apiClient.get<TicketStats>(`/analytics/stats${orgQuery(scope)}`);
}

export function fetchTrendData(scope: OrgScope): Promise<TrendDataPoint[]> {
  return apiClient.get<TrendDataPoint[]>(
    `/analytics/trends${orgQuery(scope)}`
  );
}

export function fetchAgentPerformance(
  scope: OrgScope
): Promise<AgentPerformance[]> {
  return apiClient.get<AgentPerformance[]>(
    `/analytics/agent-performance${orgQuery(scope)}`
  );
}

export function fetchStatusDistribution(
  scope: OrgScope
): Promise<{ name: string; value: number; color: string }[]> {
  return apiClient.get<{ name: string; value: number; color: string }[]>(
    `/analytics/distribution${orgQuery(scope)}`
  );
}

export function fetchOrgBreakdown(scope: OrgScope): Promise<OrgBreakdown[]> {
  return apiClient.get<OrgBreakdown[]>(
    `/analytics/org-breakdown${orgQuery(scope)}`
  );
}

export function fetchAvgResolutionByPriority(
  scope: OrgScope
): Promise<AvgResolutionByPriority[]> {
  return apiClient.get<AvgResolutionByPriority[]>(
    `/analytics/avg-resolution${orgQuery(scope)}`
  );
}

export function fetchRecentActivity(scope: OrgScope): Promise<Ticket[]> {
  return apiClient.get<Ticket[]>(`/analytics/recent${orgQuery(scope)}`);
}
