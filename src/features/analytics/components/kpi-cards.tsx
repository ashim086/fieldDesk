"use client";

import { useTicketStats } from "../hooks/use-analytics";
import { DashboardCard } from "@/components/cards/dashboard-card";
import { LoadingSkeleton } from "@/components/common/loading-skeleton";
import { ErrorState } from "@/components/common/error-state";
import { Ticket, AlertCircle, Clock, AlertTriangle, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

export function KpiCards({ className }: { className?: string }) {
  const { data, isLoading, isError, error, refetch } = useTicketStats();

  if (isLoading) {
    return <LoadingSkeleton variant="card" count={5} className={cn("sm:grid-cols-2 lg:grid-cols-5", className)} />;
  }

  if (isError) {
    return <ErrorState message="Failed to load metrics" description={error?.message} onRetry={refetch} className={className} />;
  }

  if (!data) return null;

  const cards = [
    { title: "Total Tickets", value: data.total, icon: <Ticket className="h-4 w-4" />, description: "All tickets" },
    { title: "Open", value: data.open, icon: <AlertCircle className="h-4 w-4" />, description: "Awaiting response" },
    { title: "In Progress", value: data.inProgress, icon: <Clock className="h-4 w-4" />, description: "Being worked on" },
    { title: "High Priority", value: data.high, icon: <AlertTriangle className="h-4 w-4" />, description: "Urgent attention" },
    { title: "Critical", value: data.critical, icon: <TrendingUp className="h-4 w-4" />, description: "Immediate action" },
  ];

  return (
    <div className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-5", className)}>
      {cards.map((card) => (
        <DashboardCard key={card.title} {...card} />
      ))}
    </div>
  );
}
