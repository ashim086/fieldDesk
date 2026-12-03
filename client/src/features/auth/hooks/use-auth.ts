"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAvailableUsers,
  login as loginRequest,
  logout as logoutRequest,
  register as registerRequest,
  type LoginInput,
  type RegisterInput,
} from "../api/auth";
import { applySession, clearClientSession } from "../lib/session-sync";
import { useOrganization } from "@/hooks/use-organization";

export function useUsers(organizationId?: string | null) {
  const { activeOrganization } = useOrganization();
  const scopedOrganizationId =
    organizationId !== undefined
      ? organizationId
      : (activeOrganization?.id ?? null);

  return useQuery({
    queryKey: ["users", scopedOrganizationId ?? "all"],
    queryFn: () => getAvailableUsers(scopedOrganizationId),
    staleTime: 60_000,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: LoginInput) => {
      const session = await loginRequest(input);
      await applySession(session);
      return session;
    },
    onSuccess: () => {
      queryClient.clear();
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: RegisterInput) => {
      const session = await registerRequest(input);
      await applySession(session);
      return session;
    },
    onSuccess: () => {
      queryClient.clear();
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      try {
        await logoutRequest();
      } finally {
        clearClientSession();
      }
    },
    onSuccess: () => {
      queryClient.clear();
    },
  });
}
