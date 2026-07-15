import { PermissionPageGate, PermissionGate } from "@/components/permissions/permission-gate";
import { PageHeader } from "@/components/common/page-header";
import { StaffTable } from "@/features/staff/components/staff-table";
import { StaffCreateDialog } from "@/features/staff/components/staff-create-dialog";

export default function StaffPage() {
  return (
    <PermissionPageGate permission="staff:view">
      <div className="space-y-6">
        <PageHeader
          title="Staff"
          description="Manage your staff members and their roles"
        >
          <PermissionGate permission="staff:manage">
            <StaffCreateDialog />
          </PermissionGate>
        </PageHeader>
        <StaffTable />
      </div>
    </PermissionPageGate>
  );
}
