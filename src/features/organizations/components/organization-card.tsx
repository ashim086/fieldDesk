"use client";

import Link from "next/link";
import { useState } from "react";
import { Archive, Users, Ticket } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { usePermission } from "@/hooks/use-permission";
import { useArchiveOrganization } from "../hooks/use-organizations";
import { OrganizationFormDialog } from "./organization-form-dialog";
import type { Organization } from "@/types/organization";

interface OrganizationCardProps {
  organization: Organization;
}

export function OrganizationCard({ organization }: OrganizationCardProps) {
  const { hasPermission } = usePermission();
  const archiveOrganization = useArchiveOrganization();
  const [archiveOpen, setArchiveOpen] = useState(false);
  const canManage = hasPermission("organizations:manage");

  return (
    <Card>
      <CardHeader>
        <CardTitle>{organization.name}</CardTitle>
        <CardDescription>{organization.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Users className="h-4 w-4" />
          <span>{organization.memberCount} members</span>
        </div>
        <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
          <Ticket className="h-4 w-4" />
          <span>{organization.ticketCount} tickets</span>
        </div>
      </CardContent>
      {canManage && (
        <CardFooter className="justify-end gap-2">
          <OrganizationFormDialog mode="edit" organization={organization} />
          <Button
            variant="outline"
            size="sm"
            onClick={() => setArchiveOpen(true)}
          >
            <Archive className="mr-2 h-4 w-4" />
            Archive
          </Button>
          <Link
            href={`/organizations/${organization.slug}`}
            className="inline-flex h-7 items-center gap-1 rounded-[min(var(--radius-md),12px)] border border-border bg-background px-2.5 text-[0.8rem] font-medium hover:bg-muted hover:text-foreground"
          >
            View Details
          </Link>
          <ConfirmDialog
            open={archiveOpen}
            onOpenChange={setArchiveOpen}
            title="Archive Organization"
            description={`Archive "${organization.name}"? Its users and tickets will be preserved but hidden from active organization views.`}
            confirmText="Archive"
            onConfirm={() => {
              archiveOrganization.mutate(organization.id, {
                onSuccess: () => {
                  toast.success("Organization archived");
                  setArchiveOpen(false);
                },
                onError: () => toast.error("Failed to archive organization"),
              });
            }}
            isLoading={archiveOrganization.isPending}
          />
        </CardFooter>
      )}
    </Card>
  );
}
