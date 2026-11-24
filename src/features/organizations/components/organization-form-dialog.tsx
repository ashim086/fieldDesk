"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Pencil, Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PermissionGate } from "@/components/permissions/permission-gate";
import {
  useCreateOrganization,
  useEditOrganization,
} from "../hooks/use-organizations";
import type { Organization } from "@/types/organization";

const organizationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name cannot exceed 100 characters"),
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters")
    .max(50, "Slug cannot exceed 50 characters")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase words separated by hyphens"),
  description: z
    .string()
    .trim()
    .min(5, "Description must be at least 5 characters")
    .max(1000, "Description cannot exceed 1000 characters"),
});

type OrganizationFormData = z.infer<typeof organizationSchema>;

interface OrganizationFormDialogProps {
  mode?: "create" | "edit";
  organization?: Organization;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function OrganizationFormDialog({
  mode = "create",
  organization,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
}: OrganizationFormDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = controlledOnOpenChange ?? setInternalOpen;
  const createOrganization = useCreateOrganization();
  const editOrganization = useEditOrganization();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<OrganizationFormData>({
    resolver: zodResolver(organizationSchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
    },
  });

  useEffect(() => {
    if (!open) return;
    reset({
      name: organization?.name ?? "",
      slug: organization?.slug ?? "",
      description: organization?.description ?? "",
    });
  }, [open, organization, reset]);

  const onSubmit = async (data: OrganizationFormData) => {
    try {
      if (mode === "edit" && organization) {
        await editOrganization.mutateAsync({ id: organization.id, data });
        toast.success("Organization updated");
      } else {
        await createOrganization.mutateAsync(data);
        toast.success("Organization created");
      }
      setOpen(false);
      reset();
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : mode === "edit"
          ? "Failed to update organization"
          : "Failed to create organization"
      );
    }
  };

  return (
    <>
      {controlledOpen === undefined && (
        <PermissionGate permission="organizations:manage">
          <Button
            variant={mode === "edit" ? "outline" : "default"}
            size={mode === "edit" ? "sm" : "default"}
            onClick={() => setOpen(true)}
          >
            {mode === "edit" ? (
              <Pencil className="mr-2 h-4 w-4" />
            ) : (
              <Plus className="mr-2 h-4 w-4" />
            )}
            {mode === "edit" ? "Edit" : "Add Organization"}
          </Button>
        </PermissionGate>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {mode === "edit" ? "Edit Organization" : "Add Organization"}
            </DialogTitle>
            <DialogDescription>
              {mode === "edit"
                ? "Update this organization's profile."
                : "Create a new organization for ticket and staff scoping."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="organization-name">Name</Label>
              <Input
                id="organization-name"
                {...register("name", {
                  onChange: (event) => {
                    if (mode === "create") {
                      setValue("slug", slugify(event.target.value), {
                        shouldValidate: true,
                      });
                    }
                  },
                })}
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="organization-slug">Slug</Label>
              <Input id="organization-slug" {...register("slug")} />
              {errors.slug && (
                <p className="text-sm text-destructive">{errors.slug.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="organization-description">Description</Label>
              <Textarea
                id="organization-description"
                className="min-h-[96px]"
                {...register("description")}
              />
              {errors.description && (
                <p className="text-sm text-destructive">
                  {errors.description.message}
                </p>
              )}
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
                {mode === "edit" ? "Save Changes" : "Create"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
