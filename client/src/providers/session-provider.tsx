"use client";

import { useEffect, type ReactNode } from "react";
import { ApiError } from "@/lib/api-client";
import { useSessionStore } from "@/store/session-store";
import { getSession } from "@/features/auth/api/auth";
import {
  applySession,
  clearClientSession,
} from "@/features/auth/lib/session-sync";

export function SessionProvider({ children }: { children: ReactNode }) {
  const setHydrated = useSessionStore((s) => s.setHydrated);

  useEffect(() => {
    let active = true;

    async function hydrate() {
      try {
        const session = await getSession();
        if (active) {
          await applySession(session);
        }
      } catch (error) {
        if (
          active &&
          error instanceof ApiError &&
          error.status === 401 &&
          !useSessionStore.getState().isAuthenticated
        ) {
          clearClientSession();
        }
      } finally {
        if (active) {
          useSessionStore.getState().setHydrated(true);
        }
      }
    }

    void hydrate();

    const handleUnauthorized = () => {
      clearClientSession();
      useSessionStore.getState().setHydrated(true);
    };

    window.addEventListener("fielddesk:unauthorized", handleUnauthorized);
    return () => {
      active = false;
      window.removeEventListener("fielddesk:unauthorized", handleUnauthorized);
    };
  }, [setHydrated]);

  return <>{children}</>;
}
