"use client";

import { useState } from "react";
import { Building2, Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useOrganization } from "@/hooks/use-organization";
import { usePermission } from "@/hooks/use-permission";
import { useSession } from "@/hooks/use-session";
import { isPlatformRole } from "@/lib/organization-filter";

export function OrganizationSwitcher() {
  const [open, setOpen] = useState(false);
  const {
    activeOrganization,
    availableOrganizations,
    setActiveOrganization,
  } = useOrganization();
  const { hasPermission } = usePermission();
  const { role } = useSession();
  const canSwitch = hasPermission("organizations:view");
  const canUseAllOrganizations = role ? isPlatformRole(role) : false;

  if (!canSwitch) {
    if (!activeOrganization) return null;
    return (
      <div className="flex h-9 items-center gap-2 rounded-lg px-3 text-sm">
        <Building2 className="h-4 w-4 shrink-0 text-muted-foreground" />
        <span className="truncate">{activeOrganization.name}</span>
      </div>
    );
  }

  const handleSelect = (orgId: string) => {
    setOpen(false);
    if (orgId === "all") {
      if (canUseAllOrganizations) setActiveOrganization(null);
      return;
    }
    const org = availableOrganizations.find((o) => o.id === orgId);
    if (org) setActiveOrganization(org);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        role="combobox"
        aria-expanded={open}
        className="flex h-9 w-[200px] items-center justify-between gap-1.5 rounded-lg px-3 text-sm font-normal hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50"
      >
        <Building2 className="mr-2 h-4 w-4 shrink-0" />
        <span className="truncate">
          {activeOrganization?.name ?? "All Organizations"}
        </span>
        <ChevronsUpDown className="ml-2 h-3 w-3 shrink-0 opacity-50" />
      </PopoverTrigger>
      <PopoverContent className="w-[240px] p-0">
        <Command>
          <CommandInput placeholder="Search organizations..." />
          <CommandList>
            <CommandEmpty>No organizations found.</CommandEmpty>
            <CommandGroup heading="Organizations">
              {canUseAllOrganizations && (
                <CommandItem value="all" onSelect={() => handleSelect("all")}>
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      activeOrganization === null ? "opacity-100" : "opacity-0"
                    )}
                  />
                  All Organizations
                </CommandItem>
              )}
              {availableOrganizations.map((org) => (
                <CommandItem
                  key={org.id}
                  value={org.id}
                  onSelect={() => handleSelect(org.id)}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      activeOrganization?.id === org.id
                        ? "opacity-100"
                        : "opacity-0"
                    )}
                  />
                  {org.name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
