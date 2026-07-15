"use client";

import { useMemo } from "react";
import {
  useInfiniteQuery,
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import {
  fetchTicketsPage,
  fetchTicketById,
  createNewTicket,
  editTicket,
  removeTicket,
} from "../api/tickets";
import { useOrganization } from "@/hooks/use-organization";
import { useSessionStore } from "@/store/session-store";
import type { OrgScope } from "@/lib/organization-filter";
import type { Ticket } from "@/features/tickets/types";

const PAGE_SIZE = 10;

function useScope(): OrgScope {
  const { scope } = useOrganization();
  return scope;
}

export function useTickets(externalFilters?: {
  status?: string;
  priority?: string;
  assigneeId?: string;
}) {
  const scope = useScope();
  const currentUser = useSessionStore((s) => s.currentUser);
  const filters = useMemo(() => {
    const f = { ...externalFilters };
    if (currentUser?.role === "agent" && !f.assigneeId) {
      f.assigneeId = currentUser.id;
    }
    return f;
  }, [externalFilters, currentUser]);

  return useInfiniteQuery({
    queryKey: [
      "tickets",
      "infinite",
      scope.organizationId,
      scope.role,
      scope.currentUserId,
      filters,
    ],
    queryFn: ({ pageParam }) =>
      fetchTicketsPage(scope, pageParam, PAGE_SIZE, filters),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });
}

export function useTicket(id: string) {
  const scope = useScope();
  return useQuery({
    queryKey: ["ticket", id, scope.organizationId, scope.role, scope.currentUserId],
    queryFn: () => fetchTicketById(id, scope),
    enabled: !!id,
  });
}

export function useCreateTicket() {
  const scope = useScope();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Omit<Ticket, "id" | "createdAt" | "updatedAt">) =>
      createNewTicket(data, scope),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
}

export function useEditTicket() {
  const scope = useScope();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      updates,
    }: {
      id: string;
      updates: Partial<Omit<Ticket, "id" | "createdAt">>;
    }) => editTicket(id, updates, scope),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      queryClient.invalidateQueries({ queryKey: ["ticket"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
}

export function useDeleteTicket() {
  const scope = useScope();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => removeTicket(id, scope),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
}
