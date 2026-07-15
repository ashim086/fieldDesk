import { getUsers, getUserById } from "@/services/storage";
import { delay } from "@/services/delay";
import type { User } from "@/types/user";

export async function authenticateUser(
  userId: string
): Promise<{ user: User } | { error: string }> {
  await delay(300);
  const user = getUserById(userId);
  if (!user) return { error: "User not found" };
  if (!user.isActive) return { error: "Account is inactive" };
  return { user };
}

export async function getAvailableUsers(): Promise<User[]> {
  await delay(200);
  return getUsers().filter((u) => u.isActive);
}
