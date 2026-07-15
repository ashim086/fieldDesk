export interface TicketStats {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  closed: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
}

export interface TrendDataPoint {
  date: string;
  created: number;
  resolved: number;
}

export interface AgentPerformance {
  userId: string;
  agentName: string;
  assignedCount: number;
  resolvedCount: number;
  avgResolutionHours: number;
}

export interface OrgBreakdown {
  orgName: string;
  count: number;
}

export interface AvgResolutionByPriority {
  priority: string;
  hours: number;
}

export const trendsData: TrendDataPoint[] = [
  { date: "Jul 1", created: 3, resolved: 1 },
  { date: "Jul 2", created: 2, resolved: 2 },
  { date: "Jul 3", created: 1, resolved: 0 },
  { date: "Jul 4", created: 4, resolved: 3 },
  { date: "Jul 5", created: 2, resolved: 1 },
  { date: "Jul 6", created: 3, resolved: 2 },
  { date: "Jul 7", created: 1, resolved: 4 },
  { date: "Jul 8", created: 5, resolved: 2 },
  { date: "Jul 9", created: 2, resolved: 1 },
  { date: "Jul 10", created: 3, resolved: 3 },
  { date: "Jul 11", created: 4, resolved: 2 },
  { date: "Jul 12", created: 1, resolved: 1 },
];

export const agentPerformanceData: AgentPerformance[] = [
  { userId: "user-ag-1", agentName: "Pemba Sherpa", assignedCount: 6, resolvedCount: 4, avgResolutionHours: 28 },
  { userId: "user-ag-2", agentName: "Laxmi Tamang", assignedCount: 5, resolvedCount: 3, avgResolutionHours: 36 },
  { userId: "user-ag-3", agentName: "Kiran Rai", assignedCount: 4, resolvedCount: 2, avgResolutionHours: 42 },
];

export const orgBreakdownData: OrgBreakdown[] = [
  { orgName: "Everest Trek", count: 6 },
  { orgName: "Annapurna Rescue", count: 6 },
  { orgName: "Kathmandu Tours", count: 6 },
];

export const avgResolutionByPriorityData: AvgResolutionByPriority[] = [
  { priority: "Critical", hours: 12 },
  { priority: "High", hours: 24 },
  { priority: "Medium", hours: 48 },
  { priority: "Low", hours: 96 },
];
