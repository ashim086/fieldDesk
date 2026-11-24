"use client";

import { useState, useEffect, useMemo } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Plus } from "lucide-react";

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
import { useSessionStore } from "@/store/session-store";
import { useOrganizationStore } from "@/store/organization-store";
import { useCreateTicket, useEditTicket } from "../hooks/use-tickets";
import {
  TICKET_STATUSES,
  TICKET_PRIORITIES,
  TICKET_STATUS_LABELS,
  TICKET_PRIORITY_LABELS,
} from "@/features/tickets/constants";
import { getUsers } from "@/services/storage";
import { filterByOrg } from "@/lib/organization-filter";
import { useUsers } from "@/features/auth/hooks/use-auth";
import { useOrganization } from "@/hooks/use-organization";
import { usePermission } from "@/hooks/use-permission";
import type { Ticket } from "@/features/tickets/types";

const ticketFormSchema = z.object({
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
  priority: z.enum(["low", "medium", "high", "critical"]),
  status: z.enum(["open", "in_progress", "resolved", "closed"]),
  assigneeId: z.string().nullable(),
  tags: z.string().max(300, "Tags string cannot exceed 300 characters"),
  organizationId: z.string(),
});

type TicketFormData = z.infer<typeof ticketFormSchema>;

interface TicketFormProps {
  mode?: "create" | "edit";
  initialData?: Ticket;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function TicketForm({ mode = "create", initialData, open: controlledOpen, onOpenChange: controlledOnOpenChange }: TicketFormProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const createTicket = useCreateTicket();
  const editTicket = useEditTicket();
  const currentUser = useSessionStore((s) => s.currentUser);
  const { scope } = useOrganization();
  const { hasPermission } = usePermission();
  const availableOrganizations = useOrganizationStore((s) => s.availableOrganizations);
  const canAssign = hasPermission("tickets:assign");
  const showOrgPicker = mode === "create" && !scope.organizationId;

  const open = controlledOpen ?? internalOpen;
  const setOpen = controlledOnOpenChange ?? setInternalOpen;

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
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<TicketFormData>({
    resolver: zodResolver(ticketFormSchema),
    defaultValues: {
      title: "",
      description: "",
      priority: "medium",
      status: "open",
      assigneeId: null,
      tags: "",
      organizationId: "",
    },
  });

  useEffect(() => {
    if (open && mode === "edit" && initialData) {
      reset({
        title: initialData.title,
        description: initialData.description,
        priority: initialData.priority,
        status: initialData.status,
        assigneeId: initialData.assigneeId,
        tags: initialData.tags.join(", "),
      });
    }
  }, [open, mode, initialData, reset]);

  const parseTags = (tagsStr: string) =>
    tagsStr
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

  const onSubmit = async (data: TicketFormData) => {
    if (showOrgPicker && !data.organizationId) {
      setError("organizationId", { message: "Organization is required" });
      return;
    }
    clearErrors("organizationId");
    const tags = parseTags(data.tags);
    try {
      if (mode === "edit" && initialData) {
        const updates = canAssign
          ? { ...data, tags }
          : { ...data, assigneeId: initialData.assigneeId, tags };
        await editTicket.mutateAsync({ id: initialData.id, updates });
        toast.success("Ticket updated successfully");
        setOpen(false);
      } else {
        await createTicket.mutateAsync({
          ...data,
          assigneeId: canAssign ? data.assigneeId ?? null : null,
          createdById: currentUser?.id ?? "",
          tags,
          organizationId: showOrgPicker ? data.organizationId : (scope.organizationId ?? ""),
        });
        toast.success("Ticket created successfully");
        setOpen(false);
        reset();
      }
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : mode === "edit"
          ? "Failed to update ticket"
          : "Failed to create ticket"
      );
    }
  };

  return (
    <>
      {mode === "create" && (
        <PermissionGate permission="tickets:create">
          <Button onClick={() => setOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create Ticket
          </Button>
        </PermissionGate>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{mode === "edit" ? "Edit Ticket" : "Create Ticket"}</DialogTitle>
            <DialogDescription>
              {mode === "edit"
                ? "Update the ticket details below."
                : "Fill in the details to create a new ticket."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" {...register("title")} />
              {errors.title && (
                <p className="text-sm text-destructive">{errors.title.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" className="min-h-[100px]" {...register("description")} />
              {errors.description && (
                <p className="text-sm text-destructive">{errors.description.message}</p>
              )}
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
            {showOrgPicker && (
              <div className="space-y-2">
                <Label>Organization</Label>
                <Controller
                  name="organizationId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={(val) => { field.onChange(val); clearErrors("organizationId"); }}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select an organization" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableOrganizations.map((org) => (
                          <SelectItem key={org.id} value={org.id}>
                            {org.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.organizationId?.message && (
                  <p className="text-sm text-destructive">{errors.organizationId.message}</p>
                )}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="tags">Tags</Label>
              <Input id="tags" placeholder="bug, urgent, frontend" {...register("tags")} />
              <p className="text-xs text-muted-foreground">Comma-separated tags</p>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {mode === "edit" ? "Save Changes" : "Create"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
