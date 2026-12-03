export interface Organization {
  id: string;
  name: string;
  slug: string;
  description: string;
  createdAt: string;
  isActive: boolean;
  archivedAt?: string | null;
  memberCount: number;
  ticketCount: number;
}
