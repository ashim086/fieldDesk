"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { usePermission } from "@/hooks/use-permission";
import { useUiStore } from "@/store/ui-store";
import { NAV_ITEMS, APP_NAME } from "@/lib/constants";
import {
  LayoutDashboard,
  Ticket,
  Building2,
  Users,
  BarChart3,
  Shield,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import type { Permission } from "@/types/permission";

const iconMap: Record<string, React.ReactNode> = {
  Dashboard: <LayoutDashboard className="h-4 w-4" />,
  Tickets: <Ticket className="h-4 w-4" />,
  Organizations: <Building2 className="h-4 w-4" />,
  Staff: <Users className="h-4 w-4" />,
  Analytics: <BarChart3 className="h-4 w-4" />,
  Permissions: <Shield className="h-4 w-4" />,
};

export function Sidebar() {
  const pathname = usePathname();
  const { hasPermission } = usePermission();
  const { sidebarOpen, sidebarCollapsed, setSidebarOpen, toggleSidebarCollapsed } = useUiStore();

  const visibleItems = NAV_ITEMS.filter((item) =>
    hasPermission(item.permission as Permission)
  );

  return (
    <>
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex flex-col border-r bg-sidebar transition-all duration-200 lg:static lg:z-auto",
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
          sidebarCollapsed ? "w-16" : "w-64"
        )}
      >
        <div className={cn(
          "flex h-14 items-center border-b",
          sidebarCollapsed ? "justify-center" : "justify-between px-4"
        )}>
          <Link href="/dashboard" className={cn("flex items-center gap-2 font-semibold", sidebarCollapsed && "hidden")}>
            <Ticket className="h-5 w-5 text-primary" />
            <span>{APP_NAME}</span>
          </Link>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size={sidebarCollapsed ? "icon-sm" : "icon-sm"}
              className="text-muted-foreground"
              onClick={toggleSidebarCollapsed}
            >
              {sidebarCollapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <ScrollArea className={cn("flex-1 py-2", sidebarCollapsed ? "px-2" : "px-3")}>
          <nav className="space-y-1">
            {visibleItems.map((item) => {
              const isActive =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center rounded-lg text-sm font-medium transition-colors",
                    sidebarCollapsed
                      ? "justify-center px-2 py-2"
                      : "gap-3 px-3 py-2",
                    isActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground hover:bg-sidebar-accent/50"
                  )}
                  title={sidebarCollapsed ? item.label : undefined}
                >
                  {iconMap[item.label]}
                  {!sidebarCollapsed && item.label}
                </Link>
              );
            })}
          </nav>
        </ScrollArea>
      </aside>
    </>
  );
}
