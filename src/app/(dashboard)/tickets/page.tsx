import { PermissionPageGate } from "@/components/permissions/permission-gate";
import { PageHeader } from "@/components/common/page-header";
import { TicketViewToggle } from "@/features/tickets/components/ticket-view-toggle";

export default function TicketsPage() {
  return (
    <PermissionPageGate permission="tickets:view">
      <div className="space-y-6">
        <PageHeader
          title="Tickets"
          description="Manage your support tickets"
        />
        <TicketViewToggle />
      </div>
    </PermissionPageGate>
  );
}
