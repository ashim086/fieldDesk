"use client";

import { useTicketStats } from "../hooks/use-analytics";
import { Bar } from "react-chartjs-2";
import { LoadingSkeleton } from "@/components/common/loading-skeleton";
import { ErrorState } from "@/components/common/error-state";
import { EmptyState } from "@/components/common/empty-state";
import { cn } from "@/lib/utils";
import { getCssVar, getChartColors, getTextColor } from "@/lib/chart-setup";
import { BarChart3 } from "lucide-react";
import type { ChartOptions } from "chart.js";

const PRIORITY_LABELS = ["Critical", "High", "Medium", "Low"];

export function PriorityChart({ className }: { className?: string }) {
  const { data, isLoading, isError, error, refetch } = useTicketStats();

  if (isLoading) {
    return <LoadingSkeleton variant="chart" className={className} />;
  }

  if (isError) {
    return (
      <ErrorState
        message="Failed to load priority data"
        description={error?.message}
        onRetry={refetch}
        className={className}
      />
    );
  }

  if (!data) return null;

  const values = [data.critical, data.high, data.medium, data.low];
  const total = values.reduce((a, b) => a + b, 0);

  if (total === 0) {
    return (
      <EmptyState
        message="No priority data"
        description="Priority distribution will appear here once tickets are created."
        icon={<BarChart3 className="h-12 w-12" />}
        className={className}
      />
    );
  }

  const colors = getChartColors(4);

  const chartData = {
    labels: PRIORITY_LABELS,
    datasets: [
      {
        label: "Tickets",
        data: values,
        backgroundColor: colors,
        borderColor: colors,
        borderWidth: 1,
        borderRadius: 4,
        barPercentage: 0.6,
      },
    ],
  };

  const options: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      title: {
        display: true,
        text: "Tickets by Priority",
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
          label: (ctx) => {
            const val = ctx.parsed.y ?? 0;
            const pct = total > 0 ? ((val / total) * 100).toFixed(1) : "0";
            return `${val} tickets (${pct}%)`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: getTextColor() },
      },
      y: {
        grid: { color: "hsl(var(--border))" },
        ticks: { color: getTextColor() },
        beginAtZero: true,
      },
    },
  };

  return (
    <div className={cn("rounded-lg border bg-card p-4", className)}>
      <div className="h-[280px]">
        <Bar data={chartData} options={options} />
      </div>
    </div>
  );
}
