import { PermissionPageGate } from "@/components/permissions/permission-gate";
import { PermissionGate } from "@/components/permissions/permission-gate";
import { PageHeader } from "@/components/common/page-header";
import { OrganizationsGrid } from "@/features/organizations/components/organizations-grid";
import { OrganizationFormDialog } from "@/features/organizations/components/organization-form-dialog";

export default function OrganizationsPage() {
  return (
    <PermissionPageGate permission="organizations:view">
      <div className="space-y-6">
        <PageHeader
          title="Organizations"
          description="Manage organizations and their members"
        >
          <PermissionGate permission="organizations:manage">
            <OrganizationFormDialog />
          </PermissionGate>
        </PageHeader>
        <OrganizationsGrid />
      </div>
    </PermissionPageGate>
  );
}
