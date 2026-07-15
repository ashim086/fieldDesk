import { create } from "zustand";
import type { Organization } from "@/types/organization";

interface OrganizationState {
  activeOrganization: Organization | null;
  availableOrganizations: Organization[];
  setActiveOrganization: (org: Organization | null) => void;
  setAvailableOrganizations: (orgs: Organization[]) => void;
  clearOrganization: () => void;
}

export const useOrganizationStore = create<OrganizationState>((set) => ({
  activeOrganization: null,
  availableOrganizations: [],
  setActiveOrganization: (org) => set({ activeOrganization: org }),
  setAvailableOrganizations: (orgs) => set({ availableOrganizations: orgs }),
  clearOrganization: () => set({ activeOrganization: null }),
}));
