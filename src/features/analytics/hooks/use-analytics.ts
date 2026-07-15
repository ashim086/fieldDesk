"use client";

import { useQuery } from "@tanstack/react-query";
import {
  fetchTicketStats,
  fetchTrendData,
  fetchAgentPerformance,
  fetchStatusDistribution,
  fetchOrgBreakdown,
  fetchAvgResolutionByPriority,
  fetchRecentActivity,
} from "../api/analytics";
import { useOrganization } from "@/hooks/use-organization";
import type { OrgScope } from "@/lib/organization-filter";

function useScope(): OrgScope {
  const { scope } = useOrganization();
  return scope;
}

export function useTicketStats() {
  const scope = useScope();
  return useQuery({
    queryKey: ["analytics", "stats", scope.organizationId, scope.role, scope.currentUserId],
    queryFn: () => fetchTicketStats(scope),
  });
}

export function useTrendData() {
  const scope = useScope();
  return useQuery({
    queryKey: ["analytics", "trends", scope.organizationId, scope.role, scope.currentUserId],
    queryFn: () => fetchTrendData(scope),
  });
}

export function useAgentPerformance() {
  const scope = useScope();
  return useQuery({
    queryKey: ["analytics", "agents", scope.organizationId, scope.role, scope.currentUserId],
    queryFn: () => fetchAgentPerformance(scope),
  });
}

export function useStatusDistribution() {
  const scope = useScope();
  return useQuery({
    queryKey: ["analytics", "distribution", scope.organizationId, scope.role, scope.currentUserId],
    queryFn: () => fetchStatusDistribution(scope),
  });
}

export function useOrgBreakdown() {
  const scope = useScope();
  return useQuery({
    queryKey: ["analytics", "orgs", scope.organizationId, scope.role, scope.currentUserId],
    queryFn: () => fetchOrgBreakdown(scope),
  });
}

export function useAvgResolutionByPriority() {
  const scope = useScope();
  return useQuery({
    queryKey: ["analytics", "avg-resolution", scope.organizationId, scope.role, scope.currentUserId],
    queryFn: () => fetchAvgResolutionByPriority(scope),
  });
}

export function useRecentActivity() {
  const scope = useScope();
  return useQuery({
    queryKey: ["analytics", "recent", scope.organizationId, scope.role, scope.currentUserId],
    queryFn: () => fetchRecentActivity(scope),
  });
}
