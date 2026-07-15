"use client";

import { Fragment } from "react";
import { toast } from "sonner";
import { RotateCcw, AlertCircle } from "lucide-react";

import { usePermissions, useTogglePermission, useResetPermissions } from "@/features/permissions/hooks/use-permissions";
import { ALL_PERMISSIONS, ROLES, ROLE_LABELS } from "@/types/permission";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";

export function PermissionMatrix() {
  const { data, isPending, isError, error, refetch } = usePermissions();
  const { mutate: togglePermission, isPending: isToggling } = useTogglePermission();
  const { mutate: resetToDefaults, isPending: isResetting } = useResetPermissions();

  const anyMutating = isToggling || isResetting;

  if (isPending && !data) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex justify-end">
          <div className="h-8 w-36 animate-pulse rounded-lg bg-muted" />
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Permission</TableHead>
              {ROLES.map((role) => (
                <TableHead key={role} className="text-center">
                  {ROLE_LABELS[role]}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 8 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell>
                  <div className="h-4 w-32 animate-pulse rounded bg-muted" />
                </TableCell>
                {ROLES.map((_, j) => (
                  <TableCell key={j} className="text-center">
                    <div className="mx-auto size-4 animate-pulse rounded bg-muted" />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-destructive/30 bg-destructive/5 py-12">
        <AlertCircle className="size-10 text-destructive" />
        <div className="text-center">
          <p className="font-semibold text-destructive">Failed to load permissions</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {error instanceof Error ? error.message : "An unexpected error occurred"}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          Try Again
        </Button>
      </div>
    );
  }

  if (!data || Object.keys(data).length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-dashed py-12">
        <p className="text-sm text-muted-foreground">No permissions data available</p>
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          Load Permissions
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            resetToDefaults(undefined, {
              onSuccess: () => toast.success("Permissions reset to defaults"),
              onError: () => toast.error("Failed to reset permissions"),
            })
          }
          disabled={anyMutating}
        >
          <RotateCcw className={cn("size-4", isResetting && "animate-spin")} />
          Reset to Defaults
        </Button>
      </div>
      <Table>
        <TableHeader className="sticky top-0 z-10">
          <TableRow>
            <TableHead className="bg-background">Permission</TableHead>
            {ROLES.map((role) => (
              <TableHead key={role} className="bg-background text-center">
                {ROLE_LABELS[role]}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {ALL_PERMISSIONS.map((group, groupIdx) => (
            <Fragment key={group.group}>
              <TableRow className="border-b-0">
                <TableCell
                  colSpan={ROLES.length + 1}
                  className="bg-muted/30 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                >
                  {group.group}
                </TableCell>
              </TableRow>
              {group.permissions.map((perm, permIdx) => {
                const isLast = permIdx === group.permissions.length - 1;
                return (
                  <TableRow
                    key={perm.key}
                    className={cn(
                      "transition-colors",
                      groupIdx % 2 !== 0 && "bg-muted/5",
                      isLast && "border-b"
                    )}
                  >
                    <TableCell className="font-medium">{perm.label}</TableCell>
                    {ROLES.map((role) => {
                      const checked = data[role]?.includes(perm.key) ?? false;
                      return (
                        <TableCell key={role} className="text-center">
                          <Checkbox
                            checked={checked}
                            onCheckedChange={() => {
                              togglePermission(
                                { role, permission: perm.key, currentMap: data },
                                {
                                  onSuccess: () =>
                                    toast.success(
                                      `${checked ? "Revoked" : "Granted"} "${perm.label}" for ${ROLE_LABELS[role]}`
                                    ),
                                  onError: () =>
                                    toast.error("Failed to update permission"),
                                }
                              );
                            }}
                            disabled={anyMutating}
                            aria-label={`${checked ? "Revoke" : "Grant"} ${perm.label} for ${ROLE_LABELS[role]}`}
                          />
                        </TableCell>
                      );
                    })}
                  </TableRow>
                );
              })}
            </Fragment>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
