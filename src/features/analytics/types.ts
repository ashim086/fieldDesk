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
