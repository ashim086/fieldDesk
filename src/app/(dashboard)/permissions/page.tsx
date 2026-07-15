import { PermissionPageGate, PermissionGate } from "@/components/permissions/permission-gate";
import { PageHeader } from "@/components/common/page-header";
import { PermissionMatrix } from "@/components/permissions/permission-matrix";

export default function PermissionsPage() {
  return (
    <PermissionPageGate permission="permissions:view">
      <div className="space-y-6">
        <PageHeader
          title="Permission Management"
          description="Configure role-based permissions. Changes propagate everywhere instantly."
        />
        <PermissionGate permission="permissions:manage">
          <PermissionMatrix />
        </PermissionGate>
        <p className="text-sm text-muted-foreground">
          Changes to permissions take effect immediately across all pages, navigation, and actions.
        </p>
      </div>
    </PermissionPageGate>
  );
}
