import { apiClient } from "@/lib/api-client";
import { getUsers, getUserById } from "@/services/storage";
import { delay } from "@/services/delay";
import type { User } from "@/types/user";

export async function authenticateUser(
  userId: string
): Promise<{ user: User } | { error: string }> {
  try {
    const res = await apiClient.post<{ user: User }>("/auth/login", { userId });
    return res;
  } catch {
    await delay(300);
    const user = getUserById(userId);
    if (!user) return { error: "User not found" };
    if (!user.isActive) return { error: "Account is inactive" };
    return { user };
  }
}

export async function getAvailableUsers(): Promise<User[]> {
  try {
    const users = await apiClient.get<User[]>("/users");
    return users.filter((u) => u.isActive);
  } catch {
    await delay(200);
    return getUsers().filter((u) => u.isActive);
  }
}
