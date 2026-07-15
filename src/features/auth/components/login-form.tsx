"use client";

import { useRouter } from "next/navigation";
import { useUsers, useLogin } from "../hooks/use-auth";
import { Button } from "@/components/ui/button";
import { LoadingSkeleton } from "@/components/common/loading-skeleton";
import { ErrorState } from "@/components/common/error-state";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export function LoginForm() {
  const router = useRouter();
  const { data: users = [], isLoading, error, refetch } = useUsers();
  const loginMutation = useLogin();

  const handleLogin = (userId: string) => {
    loginMutation.mutate(userId, {
      onSuccess: () => {
        router.push("/dashboard");
      },
    });
  };

  if (isLoading) {
    return <LoadingSkeleton variant="card" count={3} />;
  }

  if (error) {
    return (
      <ErrorState
        message="Failed to load users"
        onRetry={() => refetch()}
      />
    );
  }

  if (users.length === 0) {
    return (
      <div className="text-center text-sm text-muted-foreground">
        No users available.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {users.map((user) => (
        <Button
          key={user.id}
          variant="outline"
          className={cn(
            "h-auto w-full justify-start gap-3 px-3 py-4",
            loginMutation.isPending && "pointer-events-none opacity-60"
          )}
          onClick={() => handleLogin(user.id)}
        >
          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-xs">{user.avatar}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col items-start text-left">
            <span className="text-sm font-medium">{user.name}</span>
            <span className="text-xs text-muted-foreground">
              {user.role.replace(/_/g, " ")}
              {user.organizationId && ` · ${user.organizationId.replace("org-", "").replace("-", " ")}`}
            </span>
          </div>
        </Button>
      ))}
    </div>
  );
}
