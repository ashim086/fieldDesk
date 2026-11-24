"use client";

import { useState, useMemo, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Pencil } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PermissionGate } from "@/components/permissions/permission-gate";
import { useEditTicket } from "../hooks/use-tickets";
import { useUsers } from "@/features/auth/hooks/use-auth";
import { getUsers } from "@/services/storage";
import { filterByOrg } from "@/lib/organization-filter";
import { useOrganization } from "@/hooks/use-organization";
import { usePermission } from "@/hooks/use-permission";
import {
  TICKET_STATUSES,
  TICKET_PRIORITIES,
  TICKET_STATUS_LABELS,
  TICKET_PRIORITY_LABELS,
} from "@/features/tickets/constants";
import type { Ticket } from "@/features/tickets/types";

const editTicketSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(200, "Title cannot exceed 200 characters"),
  description: z
    .string()
    .trim()
    .min(1, "Description is required")
    .max(5000, "Description cannot exceed 5000 characters"),
  status: z.enum(["open", "in_progress", "resolved", "closed"]),
  priority: z.enum(["low", "medium", "high", "critical"]),
  assigneeId: z.string().nullable(),
  tags: z.string().max(300, "Tags string cannot exceed 300 characters"),
});

type EditTicketForm = z.infer<typeof editTicketSchema>;

interface TicketEditDialogProps {
  ticket: Ticket;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function TicketEditDialog({ ticket, open: controlledOpen, onOpenChange: controlledOnOpenChange }: TicketEditDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = controlledOnOpenChange ?? setInternalOpen;
  const editTicket = useEditTicket();
  const { scope } = useOrganization();
  const { hasPermission } = usePermission();
  const canAssign = hasPermission("tickets:assign");

  const { data: allUsers = [] } = useUsers();
  const sourceUsers = allUsers.length > 0 ? allUsers : getUsers();
  const users = useMemo(
    () => filterByOrg(sourceUsers.filter((u) => u.organizationId !== null), scope),
    [sourceUsers, scope]
  );

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EditTicketForm>({
    resolver: zodResolver(editTicketSchema),
    defaultValues: {
      title: ticket.title,
      description: ticket.description,
      status: ticket.status,
      priority: ticket.priority,
      assigneeId: ticket.assigneeId,
      tags: ticket.tags.join(", "),
    },
  });

  const parseTags = (tagsStr: string) =>
    tagsStr
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

  useEffect(() => {
    if (open) {
      reset({
        title: ticket.title,
        description: ticket.description,
        status: ticket.status,
        priority: ticket.priority,
        assigneeId: ticket.assigneeId,
        tags: ticket.tags.join(", "),
      });
    }
  }, [open, ticket, reset]);

  const onSubmit = async (data: EditTicketForm) => {
    const tags = parseTags(data.tags);
    try {
      await editTicket.mutateAsync({
        id: ticket.id,
        updates: canAssign
          ? { ...data, tags }
          : { ...data, assigneeId: ticket.assigneeId, tags },
      });
      toast.success("Ticket updated successfully");
      setOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update ticket");
    }
  };

  return (
    <>
      {controlledOpen === undefined && (
        <PermissionGate permission="tickets:edit">
          <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
            <Pencil className="mr-2 h-4 w-4" />
            Edit
          </Button>
        </PermissionGate>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Ticket</DialogTitle>
            <DialogDescription>
              Update the ticket details below.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" {...register("title")} />
              {errors.title && (
                <p className="text-sm text-destructive">
                  {errors.title.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" {...register("description")} />
              {errors.description && (
                <p className="text-sm text-destructive">
                  {errors.description.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TICKET_STATUSES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {TICKET_STATUS_LABELS[s]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <Controller
                name="priority"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TICKET_PRIORITIES.map((p) => (
                        <SelectItem key={p} value={p}>
                          {TICKET_PRIORITY_LABELS[p]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            {canAssign && (
              <div className="space-y-2">
                <Label>Assignee</Label>
                <Controller
                  name="assigneeId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value ?? ""}
                      onValueChange={(val) => field.onChange(val || null)}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Unassigned">
                          {field.value ? (users.find((u) => u.id === field.value)?.name ?? "Unassigned") : "Unassigned"}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">Unassigned</SelectItem>
                        {users.map((user) => (
                          <SelectItem key={user.id} value={user.id}>
                            {user.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="tags">Tags</Label>
              <Input id="tags" placeholder="bug, urgent, frontend" {...register("tags")} />
              <p className="text-xs text-muted-foreground">Comma-separated tags</p>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                Save Changes
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
