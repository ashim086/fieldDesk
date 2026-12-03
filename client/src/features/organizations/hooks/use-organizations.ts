"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createNewOrganization,
  editOrganization,
  fetchOrganizations,
  softArchiveOrganization,
  type OrganizationInput,
} from "../api/organizations";
import { useOrganization } from "@/hooks/use-organization";
import { useOrganizationStore } from "@/store/organization-store";

async function refreshOrganizationStore(
  scope: ReturnType<typeof useOrganization>["scope"],
  setAvailableOrganizations: (organizations: Awaited<ReturnType<typeof fetchOrganizations>>) => void
) {
  const organizations = await fetchOrganizations(scope);
  setAvailableOrganizations(organizations);
}

export function useOrganizations() {
  const { scope } = useOrganization();
  return useQuery({
    queryKey: ["organizations", scope.organizationId, scope.role],
    queryFn: () => fetchOrganizations(scope),
  });
}

export function useCreateOrganization() {
  const { scope } = useOrganization();
  const queryClient = useQueryClient();
  const setAvailableOrganizations = useOrganizationStore(
    (s) => s.setAvailableOrganizations
  );
  return useMutation({
    mutationFn: (data: OrganizationInput) =>
      createNewOrganization(data, scope),
    onSuccess: async () => {
      await refreshOrganizationStore(scope, setAvailableOrganizations);
      queryClient.invalidateQueries({ queryKey: ["organizations"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
}

export function useEditOrganization() {
  const { scope } = useOrganization();
  const queryClient = useQueryClient();
  const setAvailableOrganizations = useOrganizationStore(
    (s) => s.setAvailableOrganizations
  );
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: OrganizationInput }) =>
      editOrganization(id, data, scope),
    onSuccess: async () => {
      await refreshOrganizationStore(scope, setAvailableOrganizations);
      queryClient.invalidateQueries({ queryKey: ["organizations"] });
      queryClient.invalidateQueries({ queryKey: ["organization"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
}

export function useArchiveOrganization() {
  const { scope } = useOrganization();
  const { activeOrganization, setActiveOrganization, setAvailableOrganizations } =
    useOrganizationStore();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => softArchiveOrganization(id, scope),
    onSuccess: async (_archived, archivedId) => {
      await refreshOrganizationStore(scope, setAvailableOrganizations);
      if (activeOrganization?.id === archivedId) {
        setActiveOrganization(null);
      }
      queryClient.invalidateQueries({ queryKey: ["organizations"] });
      queryClient.invalidateQueries({ queryKey: ["organization"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
}
