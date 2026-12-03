"use client";

import { useEffect, useState } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { PermissionGate } from "@/components/permissions/permission-gate";
import { useCreateStaff } from "../hooks/use-staff";
import { ROLES, ROLE_LABELS } from "@/types/permission";
import { useOrganization } from "@/hooks/use-organization";
import { useSession } from "@/hooks/use-session";
import { isPlatformRole } from "@/lib/organization-filter";

const createStaffSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(100, "Name cannot exceed 100 characters"),
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Invalid email format")
    .max(255, "Email cannot exceed 255 characters"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password cannot exceed 128 characters")
    .regex(/[a-zA-Z]/, "Password must include a letter")
    .regex(/[0-9]/, "Password must include a number"),
  role: z.enum(["super_admin", "auditor", "org_admin", "team_lead", "agent"]),
  organizationId: z.string().nullable(),
  isActive: z.boolean(),
});

type CreateStaffForm = z.infer<typeof createStaffSchema>;

export function StaffCreateDialog() {
  const [open, setOpen] = useState(false);
  const createStaff = useCreateStaff();
  const { activeOrganization, availableOrganizations } = useOrganization();
  const { role } = useSession();
  const isPlatformUser = role ? isPlatformRole(role) : false;

  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<CreateStaffForm>({
    resolver: zodResolver(createStaffSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "agent",
      organizationId: activeOrganization?.id ?? null,
      isActive: true,
    },
  });

  useEffect(() => {
    if (!open) return;
    reset({
      name: "",
      email: "",
      password: "",
      role: "agent",
      organizationId: activeOrganization?.id ?? null,
      isActive: true,
    });
  }, [activeOrganization, open, reset]);

  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((n) => n.charAt(0).toUpperCase())
      .slice(0, 2)
      .join("");

  const onSubmit = async (data: CreateStaffForm) => {
    if (isPlatformUser && !data.organizationId) {
      setError("organizationId", { message: "Organization is required for platform users" });
      return;
    }
    clearErrors("organizationId");

    try {
      await createStaff.mutateAsync({
        name: data.name,
        email: data.email,
        password: data.password,
        avatar: getInitials(data.name),
        role: data.role,
        organizationId: isPlatformUser
          ? data.organizationId
          : activeOrganization?.id ?? null,
        isActive: data.isActive,
      });
      toast.success("Staff member created successfully");
      setOpen(false);
      reset();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create staff member");
    }
  };

  return (
    <>
      <PermissionGate permission="staff:manage">
        <Button onClick={() => setOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Staff
        </Button>
      </PermissionGate>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Staff Member</DialogTitle>
            <DialogDescription>
              Fill in the details to add a new staff member.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" {...register("name")} />
              {errors.name && (
                <p className="text-sm text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...register("email")} />
              {errors.email && (
                <p className="text-sm text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Temporary password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                {...register("password")}
              />
              <p className="text-xs text-muted-foreground">
                At least 8 characters with one letter and one number.
              </p>
              {errors.password && (
                <p className="text-sm text-destructive">
                  {errors.password.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Controller
                name="role"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ROLES.map((role) => (
                        <SelectItem key={role} value={role}>
                          {ROLE_LABELS[role]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            {isPlatformUser && (
              <div className="space-y-2">
                <Label>Organization</Label>
                <Controller
                  name="organizationId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value ?? ""}
                      onValueChange={(value) => { field.onChange(value); clearErrors("organizationId"); }}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Choose organization" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableOrganizations.map((organization) => (
                          <SelectItem
                            key={organization.id}
                            value={organization.id}
                          >
                            {organization.name}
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
            <div className="flex items-center gap-2">
              <Controller
                name="isActive"
                control={control}
                render={({ field }) => (
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    id="isActive"
                  />
                )}
              />
              <Label htmlFor="isActive">Active</Label>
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
                Create
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
