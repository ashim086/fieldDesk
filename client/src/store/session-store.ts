import { create } from "zustand";
import type { User } from "@/types/user";

interface SessionState {
  currentUser: User | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  login: (user: User) => void;
  logout: () => void;
  setUser: (user: User) => void;
  setHydrated: (hydrated: boolean) => void;
}

export const useSessionStore = create<SessionState>((set) => ({
  currentUser: null,
  isAuthenticated: false,
  isHydrated: false,
  login: (user) =>
    set({ currentUser: user, isAuthenticated: true, isHydrated: true }),
  logout: () =>
    set({ currentUser: null, isAuthenticated: false, isHydrated: true }),
  setUser: (user) =>
    set({ currentUser: user, isAuthenticated: true, isHydrated: true }),
  setHydrated: (hydrated) => set({ isHydrated: hydrated }),
}));
