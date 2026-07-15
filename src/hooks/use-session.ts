import { useSessionStore } from "@/store/session-store";

export function useSession() {
  const currentUser = useSessionStore((s) => s.currentUser);
  const isAuthenticated = useSessionStore((s) => s.isAuthenticated);
  const login = useSessionStore((s) => s.login);
  const logout = useSessionStore((s) => s.logout);
  const setUser = useSessionStore((s) => s.setUser);

  return {
    currentUser,
    isAuthenticated,
    role: currentUser?.role ?? null,
    organizationId: currentUser?.organizationId ?? null,
    login,
    logout,
    setUser,
  };
}
