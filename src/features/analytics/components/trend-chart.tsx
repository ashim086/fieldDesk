"use client";

import { useTrendData } from "../hooks/use-analytics";
import { Line } from "react-chartjs-2";
import { LoadingSkeleton } from "@/components/common/loading-skeleton";
import { ErrorState } from "@/components/common/error-state";
import { EmptyState } from "@/components/common/empty-state";
import { cn } from "@/lib/utils";
import { getCssVar, getTextColor } from "@/lib/chart-setup";
import { TrendingUp } from "lucide-react";
import type { ChartOptions } from "chart.js";

export function TrendChart({ className }: { className?: string }) {
  const { data, isLoading, isError, error, refetch } = useTrendData();

  if (isLoading) {
    return <LoadingSkeleton variant="chart" className={className} />;
  }

  if (isError) {
    return (
      <ErrorState
        message="Failed to load trend data"
        description={error?.message}
        onRetry={refetch}
        className={className}
      />
    );
  }

  if (!data || data.length === 0) {
    return (
      <EmptyState
        message="No trend data yet"
        description="Ticket trends will appear here once data is available."
        icon={<TrendingUp className="h-12 w-12" />}
        className={className}
      />
    );
  }

  const createdColor = getCssVar("--chart-1");
  const resolvedColor = getCssVar("--chart-2");
  const createdFill = getCssVar("--chart-1-fill");
  const resolvedFill = getCssVar("--chart-2-fill");

  const chartData = {
    labels: data.map((d) => d.date),
    datasets: [
      {
        label: "Created",
        data: data.map((d) => d.created),
        borderColor: createdColor,
        backgroundColor: createdFill,
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: createdColor,
      },
      {
        label: "Resolved",
        data: data.map((d) => d.resolved),
        borderColor: resolvedColor,
        backgroundColor: resolvedFill,
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: resolvedColor,
      },
    ],
  };

  const options: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      title: {
        display: true,
        text: "Ticket Trends (7-day)",
        color: getTextColor(),
        font: { size: 14, weight: 600 },
        padding: { bottom: 16 },
      },
      legend: {
        position: "top",
        labels: {
          color: getTextColor(),
          usePointStyle: true,
          pointStyle: "circle",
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
          label: (ctx) => `${ctx.dataset.label}: ${ctx.parsed.y} tickets`,
        },
      },
    },
    scales: {
      x: {
        grid: { color: "hsl(var(--border))" },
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
        <Line data={chartData} options={options} />
      </div>
    </div>
  );
}
