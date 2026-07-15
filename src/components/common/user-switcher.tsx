"use client";

import { useState } from "react";
import { Check, ChevronsUpDown, UserCircle } from "lucide-react";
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
import { useUsers, useLogin } from "@/features/auth/hooks/use-auth";
import { useSessionStore } from "@/store/session-store";

export function UserSwitcher() {
  const [open, setOpen] = useState(false);
  const { data: users = [] } = useUsers();
  const loginMutation = useLogin();
  const currentUser = useSessionStore((s) => s.currentUser);

  const handleSelect = (userId: string) => {
    setOpen(false);
    if (userId !== currentUser?.id) {
      loginMutation.mutate(userId);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        role="combobox"
        aria-expanded={open}
        className="flex h-9 w-[200px] items-center justify-between gap-1.5 rounded-lg px-3 text-sm font-normal hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50"
      >
        <UserCircle className="mr-2 h-4 w-4 shrink-0" />
        <span className="truncate">{currentUser?.name ?? "Select user"}</span>
        <ChevronsUpDown className="ml-2 h-3 w-3 shrink-0 opacity-50" />
      </PopoverTrigger>
      <PopoverContent className="w-[240px] p-0">
        <Command>
          <CommandInput placeholder="Search users..." />
          <CommandList>
            <CommandEmpty>No users found.</CommandEmpty>
            <CommandGroup heading="Users">
              {users.map((user) => (
                <CommandItem
                  key={user.id}
                  value={user.id}
                  onSelect={() => handleSelect(user.id)}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      currentUser?.id === user.id
                        ? "opacity-100"
                        : "opacity-0"
                    )}
                  />
                  <div className="flex flex-1 flex-col">
                    <span>{user.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {user.role.replace("_", " ")}
                    </span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
