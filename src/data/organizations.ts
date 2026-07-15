import type { Organization } from "@/types/organization";

export const organizations: Organization[] = [
  {
    id: "org-everest",
    name: "Everest Trek Expeditions",
    slug: "everest-trek",
    description: "Premium trekking expeditions to Everest Base Camp and surrounding regions in the Khumbu Valley.",
    createdAt: "2024-01-15T00:00:00Z",
    isActive: true,
    archivedAt: null,
    memberCount: 3,
    ticketCount: 6,
  },
  {
    id: "org-annapurna",
    name: "Annapurna Rescue Ops",
    slug: "annapurna-rescue",
    description: "Mountain rescue operations and safety management throughout the Annapurna Conservation Area.",
    createdAt: "2024-03-01T00:00:00Z",
    isActive: true,
    archivedAt: null,
    memberCount: 3,
    ticketCount: 6,
  },
  {
    id: "org-kathmandu",
    name: "Kathmandu Valley Tours",
    slug: "kathmandu-tours",
    description: "Cultural heritage tours and city expeditions across the Kathmandu Valley's UNESCO sites.",
    createdAt: "2024-06-20T00:00:00Z",
    isActive: true,
    archivedAt: null,
    memberCount: 3,
    ticketCount: 6,
  },
];
