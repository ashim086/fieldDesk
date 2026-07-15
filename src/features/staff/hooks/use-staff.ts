"use client";

import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchStaffPage, createStaffMember, editStaffMember, removeStaffMember } from "../api/staff";
import { useOrganization } from "@/hooks/use-organization";
import type { OrgScope } from "@/lib/organization-filter";
import type { User } from "@/types/user";

const PAGE_SIZE = 10;

function useScope(): OrgScope {
  const { scope } = useOrganization();
  return scope;
}

export function useStaff() {
  const scope = useScope();
  return useInfiniteQuery({
    queryKey: ["staff", "infinite", scope.organizationId],
    queryFn: ({ pageParam }) => fetchStaffPage(scope, pageParam, PAGE_SIZE),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });
}

export function useCreateStaff() {
  const scope = useScope();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Omit<User, "id" | "createdAt">) =>
      createStaffMember(data, scope),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["organizations"] });
    },
  });
}

export function useEditStaff() {
  const scope = useScope();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      updates,
    }: {
      id: string;
      updates: Partial<Omit<User, "id" | "createdAt">>;
    }) => editStaffMember(id, updates, scope),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["organizations"] });
    },
  });
}

export function useDeleteStaff() {
  const scope = useScope();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => removeStaffMember(id, scope),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["organizations"] });
    },
  });
}
