import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PermissionPageGate } from "@/components/permissions/permission-gate";
import { PageHeader } from "@/components/common/page-header";
import { OrganizationDetail } from "@/features/organizations/components/organization-detail";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function OrganizationDetailPage({ params }: PageProps) {
  const { slug } = await params;

  return (
    <PermissionPageGate permission="organizations:view">
      <div className="space-y-4">
        <Link
          href="/organizations"
          className={cn(
            buttonVariants({ variant: "ghost", size: "sm" }),
            "w-fit gap-2"
          )}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Organizations
        </Link>
        <PageHeader
          title="Organization Details"
          description="View organization information and members"
        />
        <OrganizationDetail organizationId={slug} />
      </div>
    </PermissionPageGate>
  );
}
