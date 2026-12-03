import { apiClient } from "@/lib/api-client";
import type { Organization } from "@/types/organization";
import type { Permission } from "@/types/permission";
import type { User } from "@/types/user";

export interface AuthSession {
  user: User;
  organization: Organization | null;
  permissions: Permission[];
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  organizationName: string;
  organizationSlug?: string;
}

export function login(input: LoginInput): Promise<AuthSession> {
  return apiClient.post<AuthSession>("/auth/login", input);
}

export function register(input: RegisterInput): Promise<AuthSession> {
  return apiClient.post<AuthSession>("/auth/register", input);
}

export function getSession(): Promise<AuthSession> {
  return apiClient.get<AuthSession>("/auth/me");
}

export function logout(): Promise<{ success: boolean }> {
  return apiClient.post<{ success: boolean }>("/auth/logout");
}

export async function getAvailableUsers(
  organizationId?: string | null
): Promise<User[]> {
  const query = organizationId
    ? `?organizationId=${encodeURIComponent(organizationId)}`
    : "";
  const users = await apiClient.get<User[]>(`/users${query}`);
  return users.filter((user) => user.isActive);
}
