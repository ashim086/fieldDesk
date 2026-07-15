"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Shield, Eye, Building2, Users, Headset } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useSessionStore } from "@/store/session-store";
import { usePermissionStore } from "@/store/permission-store";
import { useOrganizationStore } from "@/store/organization-store";
import { getPermissions, getOrganizations, getUsers } from "@/services/storage";
import { isPlatformRole } from "@/lib/organization-filter";
import type { Role } from "@/types/user";

const ROLE_ICONS: Record<Role, typeof Shield> = {
  super_admin: Shield,
  auditor: Eye,
  org_admin: Building2,
  team_lead: Users,
  agent: Headset,
};

const ROLE_LABELS: Record<Role, string> = {
  super_admin: "Super Admin",
  auditor: "Auditor",
  org_admin: "Organization Admin",
  team_lead: "Team Lead",
  agent: "Agent",
};

export function SessionSimulator() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);

  const users = useMemo(() => getUsers().filter((u) => u.isActive), []);
  const orgs = useMemo(() => getOrganizations(), []);

  const roleOrgs = useMemo(() => {
    if (!selectedRole) return [];
    const roleUserOrgs = users
      .filter((u) => u.role === selectedRole)
      .map((u) => u.organizationId)
      .filter(Boolean) as string[];
    const uniqueIds = [...new Set(roleUserOrgs)];
    if (isPlatformRole(selectedRole)) return orgs;
    return orgs.filter((o) => uniqueIds.includes(o.id));
  }, [selectedRole, users, orgs]);

  const handleRoleSelect = (role: Role) => {
    setSelectedRole(role);
    if (!isPlatformRole(role)) {
      const userOrgId = users.find((u) => u.role === role)?.organizationId;
      setSelectedOrgId(userOrgId ?? null);
    } else {
      setSelectedOrgId(null);
    }
  };

  const handleStart = async () => {
    if (!selectedRole) return;
    setIsStarting(true);

    const matchingUser = users.find((u) => {
      if (u.role !== selectedRole) return false;
      if (selectedOrgId && u.organizationId !== selectedOrgId) return false;
      return true;
    });

    if (!matchingUser) {
      setIsStarting(false);
      return;
    }

    const login = useSessionStore.getState().login;
    const setPermissionMap = usePermissionStore.getState().setPermissionMap;
    const setAvailableOrganizations = useOrganizationStore.getState().setAvailableOrganizations;
    const setActiveOrganization = useOrganizationStore.getState().setActiveOrganization;

    login(matchingUser);
    const perms = getPermissions();
    setPermissionMap(perms);
    const allOrgs = getOrganizations();
    const availableOrgs = isPlatformRole(matchingUser.role)
      ? allOrgs
      : allOrgs.filter((o) => o.id === matchingUser.organizationId);
    setAvailableOrganizations(availableOrgs);
    const userOrg = allOrgs.find((o) => o.id === matchingUser.organizationId);
    setActiveOrganization(userOrg ?? null);

    router.push("/dashboard");
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">FieldDesk</CardTitle>
        <CardDescription className="text-base">Multi-Organization Ticket Dashboard</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="text-center text-sm font-medium text-muted-foreground">
          Select a User Session
        </div>

        <div className="space-y-1">
          {(Object.keys(ROLE_LABELS) as Role[]).map((role) => {
            const Icon = ROLE_ICONS[role];
            return (
              <button
                key={role}
                type="button"
                onClick={() => handleRoleSelect(role)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm transition-colors",
                  selectedRole === role
                    ? "bg-accent text-accent-foreground font-medium"
                    : "hover:bg-muted text-muted-foreground"
                )}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {ROLE_LABELS[role]}
              </button>
            );
          })}
        </div>

        {selectedRole && (
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">
              Organization{isPlatformRole(selectedRole) ? " (only for platform roles)" : ""}
            </label>
            <Select
              value={selectedOrgId ?? ""}
              onValueChange={(val) => setSelectedOrgId(val || null)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select an organization" />
              </SelectTrigger>
              <SelectContent>
                {isPlatformRole(selectedRole) && (
                  <SelectItem value="">All Organizations</SelectItem>
                )}
                {roleOrgs.map((org) => (
                  <SelectItem key={org.id} value={org.id}>
                    {org.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <Button
          className="w-full"
          size="lg"
          disabled={!selectedRole || isStarting}
          onClick={handleStart}
        >
          {isStarting ? "Starting Session..." : "Start Session"}
        </Button>
      </CardContent>
    </Card>
  );
}
