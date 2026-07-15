import type { Permission, PermissionMap } from "@/types/permission";
import type { Role } from "@/types/user";
import { can } from "./permission-engine";

export interface RouteGuardResult {
  allowed: boolean;
  redirectTo?: string;
}

const publicRoutes = ["/login"];

export function isPublicRoute(pathname: string): boolean {
  return publicRoutes.some((route) => pathname.startsWith(route));
}

export function checkRoutePermission(
  pathname: string,
  role: Role,
  permissionMap: PermissionMap
): RouteGuardResult {
  const routePermissions = getRoutePermission(pathname);
  if (!routePermissions) return { allowed: true };
  const allowed = can(role, routePermissions, permissionMap);
  return {
    allowed,
    redirectTo: allowed ? undefined : "/dashboard",
  };
}

function getRoutePermission(pathname: string): Permission | null {
  if (pathname.startsWith("/dashboard")) return "analytics:view";
  if (pathname.startsWith("/tickets")) return "tickets:view";
  if (pathname.startsWith("/organizations")) return "organizations:view";
  if (pathname.startsWith("/staff")) return "staff:view";
  if (pathname.startsWith("/analytics")) return "analytics:view";
  if (pathname.startsWith("/permissions")) return "permissions:view";
  if (pathname.startsWith("/settings")) return "settings:view";
  return null;
}
