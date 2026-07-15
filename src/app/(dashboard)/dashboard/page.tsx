import { PermissionPageGate } from "@/components/permissions/permission-gate";
import { PageHeader } from "@/components/common/page-header";
import { KpiCards } from "@/features/analytics/components/kpi-cards";
import { TrendChart } from "@/features/analytics/components/trend-chart";
import { PriorityChart } from "@/features/analytics/components/priority-chart";
import { OrganizationChart } from "@/features/analytics/components/organization-chart";
import { WorkloadChart } from "@/features/analytics/components/workload-chart";

export default function DashboardPage() {
  return (
    <PermissionPageGate permission="analytics:view">
      <div className="space-y-6">
        <PageHeader
          title="Dashboard"
          description="Overview of your ticket operations"
        />
        <KpiCards />
        <div className="grid gap-6 lg:grid-cols-2">
          <TrendChart />
          <PriorityChart />
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <OrganizationChart />
          <WorkloadChart />
        </div>
      </div>
    </PermissionPageGate>
  );
}
