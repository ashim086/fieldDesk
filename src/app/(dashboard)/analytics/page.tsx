import { PermissionPageGate } from "@/components/permissions/permission-gate";
import { PageHeader } from "@/components/common/page-header";
import { KpiCards } from "@/features/analytics/components/kpi-cards";
import { TrendChart } from "@/features/analytics/components/trend-chart";
import { PriorityChart } from "@/features/analytics/components/priority-chart";
import { StatusChart } from "@/features/analytics/components/status-chart";
import { OrganizationChart } from "@/features/analytics/components/organization-chart";
import { WorkloadChart } from "@/features/analytics/components/workload-chart";
import { ActivityFeed } from "@/features/analytics/components/activity-feed";

export default function AnalyticsPage() {
  return (
    <PermissionPageGate permission="analytics:view">
      <div className="space-y-6">
        <PageHeader
          title="Analytics"
          description="Detailed ticket analytics and performance metrics"
        />
        <KpiCards />
        <div className="grid gap-6 lg:grid-cols-2">
          <TrendChart />
          <PriorityChart />
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <StatusChart />
          <OrganizationChart />
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <WorkloadChart />
          <ActivityFeed />
        </div>
      </div>
    </PermissionPageGate>
  );
}
