"use client";

import { useOrgBreakdown } from "../hooks/use-analytics";
import { Bar } from "react-chartjs-2";
import { LoadingSkeleton } from "@/components/common/loading-skeleton";
import { ErrorState } from "@/components/common/error-state";
import { EmptyState } from "@/components/common/empty-state";
import { cn } from "@/lib/utils";
import { getCssVar, getChartColors, getTextColor } from "@/lib/chart-setup";
import { Building2 } from "lucide-react";
import type { ChartOptions } from "chart.js";

export function OrganizationChart({ className }: { className?: string }) {
  const { data, isLoading, isError, error, refetch } = useOrgBreakdown();

  if (isLoading) {
    return <LoadingSkeleton variant="chart" className={className} />;
  }

  if (isError) {
    return (
      <ErrorState
        message="Failed to load organization breakdown"
        description={error?.message}
        onRetry={refetch}
        className={className}
      />
    );
  }

  if (!data || data.length === 0) {
    return (
      <EmptyState
        message="No organization data"
        description="Organization breakdown will appear here once data is available."
        icon={<Building2 className="h-12 w-12" />}
        className={className}
      />
    );
  }

  const colors = getChartColors(data.length);

  const chartData = {
    labels: data.map((d) => d.orgName),
    datasets: [
      {
        label: "Tickets",
        data: data.map((d) => d.count),
        backgroundColor: colors,
        borderColor: colors,
        borderWidth: 1,
        borderRadius: 4,
        barPercentage: 0.5,
      },
    ],
  };

  const options: ChartOptions<"bar"> = {
    indexAxis: "y",
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      title: {
        display: true,
        text: "Tickets by Organization",
        color: getTextColor(),
        font: { size: 14, weight: 600 },
        padding: { bottom: 16 },
      },
      legend: { display: false },
      tooltip: {
        backgroundColor: getCssVar("--popover"),
        titleColor: getTextColor(),
        bodyColor: getCssVar("--muted-foreground"),
        borderColor: `hsl(var(--border))`,
        borderWidth: 1,
        padding: 12,
        callbacks: {
          label: (ctx) => `${ctx.parsed.x} tickets`,
        },
      },
    },
    scales: {
      x: {
        grid: { color: "hsl(var(--border))" },
        ticks: { color: getTextColor() },
        beginAtZero: true,
      },
      y: {
        grid: { display: false },
        ticks: { color: getTextColor() },
      },
    },
  };

  const height = Math.max(200, data.length * 56);

  return (
    <div className={cn("rounded-lg border bg-card p-4", className)}>
      <div style={{ height }}>
        <Bar data={chartData} options={options} />
      </div>
    </div>
  );
}
