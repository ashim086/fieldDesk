"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { fetchTicketsPage } from "@/features/tickets/api/tickets";
import { createOrgScope } from "@/lib/organization-filter";
import { useSession } from "@/hooks/use-session";
import type { TicketStatus } from "@/types/ticket";

interface OrganizationStatsProps {
  organizationId: string;
}

const STAT_DISPLAY: { key: TicketStatus; label: string }[] = [
  { key: "open", label: "Open" },
  { key: "in_progress", label: "In Progress" },
  { key: "resolved", label: "Resolved" },
  { key: "closed", label: "Closed" },
];

export function OrganizationStats({ organizationId }: OrganizationStatsProps) {
  const { role } = useSession();
  const { data } = useQuery({
    queryKey: ["organization-tickets", organizationId],
    queryFn: () =>
      fetchTicketsPage(
        createOrgScope(organizationId, role ?? "agent"),
        0,
        100
      ),
  });

  const tickets = data?.data ?? [];

  const stats = useMemo(
    () => [
      { label: "Total", count: tickets.length },
      ...STAT_DISPLAY.map((s) => ({
        label: s.label,
        count: tickets.filter((t) => t.status === s.key).length,
      })),
    ],
    [tickets]
  );

  return (
    <div>
      <h3 className="mb-3 text-lg font-semibold">Ticket Stats</h3>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader>
              <CardTitle>{stat.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{stat.count}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
