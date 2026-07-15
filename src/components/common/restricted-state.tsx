import { cn } from "@/lib/utils";
import { ShieldAlert } from "lucide-react";

interface RestrictedStateProps {
  message?: string;
  description?: string;
  className?: string;
}

export function RestrictedState({
  message = "Access Restricted",
  description = "You do not have the required permissions to view this content.",
  className,
}: RestrictedStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center",
        className
      )}
    >
      <div className="mb-4 text-amber-500">
        <ShieldAlert className="h-12 w-12" />
      </div>
      <h3 className="mb-1 text-lg font-semibold">{message}</h3>
      <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
