import { useSessionStore } from "@/store/session-store";

export function useSession() {
  const currentUser = useSessionStore((s) => s.currentUser);
  const isAuthenticated = useSessionStore((s) => s.isAuthenticated);
  const isHydrated = useSessionStore((s) => s.isHydrated);
  const login = useSessionStore((s) => s.login);
  const logout = useSessionStore((s) => s.logout);
  const setUser = useSessionStore((s) => s.setUser);
  const setHydrated = useSessionStore((s) => s.setHydrated);

  return {
    currentUser,
    isAuthenticated,
    isHydrated,
    role: currentUser?.role ?? null,
    organizationId: currentUser?.organizationId ?? null,
    login,
    logout,
    setUser,
    setHydrated,
  };
}
