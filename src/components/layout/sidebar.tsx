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
  const { sidebarOpen, setSidebarOpen } = useUiStore();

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
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r bg-sidebar transition-transform duration-200 lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-14 items-center justify-between border-b px-4">
          <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
            <Ticket className="h-5 w-5 text-primary" />
            <span>{APP_NAME}</span>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        <ScrollArea className="flex-1 px-3 py-2">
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
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground hover:bg-sidebar-accent/50"
                  )}
                >
                  {iconMap[item.label]}
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </ScrollArea>
        <div className="border-t p-3">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-muted-foreground"
            onClick={() => setSidebarOpen(false)}
          >
            <ChevronLeft className="h-4 w-4" />
            Collapse
          </Button>
        </div>
      </aside>
    </>
  );
}
