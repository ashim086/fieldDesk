"use client";
import { useState } from "react";
import { LayoutList, Columns3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TicketsTable } from "./ticket-table";
import { KanbanBoard } from "./kanban-board";
import { TicketForm } from "./ticket-form";

type ViewMode = "table" | "board";

export function TicketViewToggle() {
  const [view, setView] = useState<ViewMode>("board");
  return (
    <>
      <div className="flex items-center gap-2">
        <div className="flex overflow-hidden rounded-md border">
          <Button variant={view === "table" ? "default" : "ghost"} size="sm" className="rounded-none px-3" onClick={() => setView("table")}>
            <LayoutList className="h-4 w-4" />
          </Button>
          <Button variant={view === "board" ? "default" : "ghost"} size="sm" className="rounded-none px-3" onClick={() => setView("board")}>
            <Columns3 className="h-4 w-4" />
          </Button>
        </div>
        <TicketForm />
      </div>
      {view === "table" ? <TicketsTable /> : <KanbanBoard />}
    </>
  );
}
