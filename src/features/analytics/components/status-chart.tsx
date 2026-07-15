"use client";

import { useStatusDistribution } from "../hooks/use-analytics";
import { Doughnut } from "react-chartjs-2";
import { LoadingSkeleton } from "@/components/common/loading-skeleton";
import { ErrorState } from "@/components/common/error-state";
import { EmptyState } from "@/components/common/empty-state";
import { cn } from "@/lib/utils";
import { getCssVar, getChartColors, getTextColor } from "@/lib/chart-setup";
import { PieChart } from "lucide-react";
import type { ChartOptions } from "chart.js";

export function StatusChart({ className }: { className?: string }) {
  const { data, isLoading, isError, error, refetch } = useStatusDistribution();

  if (isLoading) {
    return <LoadingSkeleton variant="chart" className={className} />;
  }

  if (isError) {
    return (
      <ErrorState
        message="Failed to load status distribution"
        description={error?.message}
        onRetry={refetch}
        className={className}
      />
    );
  }

  if (!data || data.length === 0) {
    return (
      <EmptyState
        message="No status data"
        description="Status distribution will appear here once tickets are created."
        icon={<PieChart className="h-12 w-12" />}
        className={className}
      />
    );
  }

  const total = data.reduce((s, d) => s + d.value, 0);
  const chartColors = getChartColors(data.length);

  const chartData = {
    labels: data.map((d) => d.name),
    datasets: [
      {
        data: data.map((d) => d.value),
        backgroundColor: data.map((_, i) => chartColors[i % chartColors.length]),
        borderColor: "hsl(var(--card))",
        borderWidth: 3,
        hoverOffset: 8,
      },
    ],
  };

  const options: ChartOptions<"doughnut"> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "60%",
    plugins: {
      title: {
        display: true,
        text: "Status Distribution",
        color: getTextColor(),
        font: { size: 14, weight: 600 },
        padding: { bottom: 16 },
      },
      legend: {
        position: "bottom",
        labels: {
          color: getTextColor(),
          usePointStyle: true,
          pointStyle: "circle",
          padding: 16,
        },
      },
      tooltip: {
        backgroundColor: getCssVar("--popover"),
        titleColor: getTextColor(),
        bodyColor: getCssVar("--muted-foreground"),
        borderColor: `hsl(var(--border))`,
        borderWidth: 1,
        padding: 12,
        callbacks: {
          label: (ctx) => {
            const val = ctx.parsed;
            const pct = total > 0 ? ((val / total) * 100).toFixed(1) : "0";
            return `${ctx.label}: ${val} tickets (${pct}%)`;
          },
        },
      },
    },
  };

  return (
    <div className={cn("rounded-lg border bg-card p-4", className)}>
      <div className="h-[280px]">
        <Doughnut data={chartData} options={options} />
      </div>
    </div>
  );
}
