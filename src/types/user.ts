export type Role = "super_admin" | "auditor" | "org_admin" | "team_lead" | "agent";

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: Role;
  organizationId: string | null;
  isActive: boolean;
  createdAt: string;
}
