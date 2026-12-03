"use client";

import type { ReactNode } from "react";
import { usePermission } from "@/hooks/use-permission";
import { RestrictedState } from "@/components/common/restricted-state";
import type { Permission } from "@/types/permission";

interface PermissionGateProps {
  permission: Permission;
  fallback?: ReactNode;
  children: ReactNode;
}

export function PermissionGate({
  permission,
  fallback,
  children,
}: PermissionGateProps) {
  const { hasPermission } = usePermission();
  const allowed = hasPermission(permission);

  if (!allowed) {
    if (fallback !== undefined) return <>{fallback}</>;
    return null;
  }

  return <>{children}</>;
}

interface PermissionPageGateProps {
  permission: Permission;
  children: ReactNode;
}

export function PermissionPageGate({
  permission,
  children,
}: PermissionPageGateProps) {
  const { hasPermission } = usePermission();

  if (!hasPermission(permission)) {
    return <RestrictedState />;
  }

  return <>{children}</>;
}
