"use client";

import { useRouter } from "next/navigation";
import { Menu, Moon, Sun, LogOut } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { useUiStore } from "@/store/ui-store";
import { useSessionStore } from "@/store/session-store";
import { usePermissionStore } from "@/store/permission-store";
import { useOrganizationStore } from "@/store/organization-store";
import { UserSwitcher } from "@/components/common/user-switcher";
import { OrganizationSwitcher } from "@/components/common/organization-switcher";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Navbar() {
  const router = useRouter();
  const { setTheme, theme } = useTheme();
  const { toggleSidebar } = useUiStore();
  const currentUser = useSessionStore((s) => s.currentUser);

  const handleSignOut = () => {
    useSessionStore.getState().logout();
    usePermissionStore.getState().setPermissionMap({ super_admin: [], auditor: [], org_admin: [], team_lead: [], agent: [] });
    useOrganizationStore.getState().setAvailableOrganizations([]);
    useOrganizationStore.getState().setActiveOrganization(null);
    router.push("/");
  };

  return (
    <header className="flex h-14 items-center gap-4 border-b bg-background px-4 lg:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={toggleSidebar}
      >
        <Menu className="h-5 w-5" />
      </Button>

      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-muted-foreground">Session:</span>
        <UserSwitcher />
        <OrganizationSwitcher />
      </div>

      <div className="ml-auto flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger className="flex size-8 items-center justify-center rounded-full hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-xs">
                {currentUser?.avatar ?? "?"}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuGroup>
              <DropdownMenuLabel>
                <div className="flex flex-col">
                  <span>{currentUser?.name}</span>
                  <span className="text-xs font-normal text-muted-foreground">
                    {currentUser?.role?.replace("_", " ")}
                  </span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut}>
                <LogOut className="mr-2 h-4 w-4" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
