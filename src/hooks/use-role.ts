import { useSession } from "./use-session";

export function useRole() {
  const { role } = useSession();
  return { role };
}
