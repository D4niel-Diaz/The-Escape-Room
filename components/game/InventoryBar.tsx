// components/game/InventoryBar.tsx
"use client";
import { useState } from "react";
import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ITEMS } from "@/game/data";
import { useGame } from "@/game/GameContext";
import type { ItemId } from "@/game/type";
import { cn } from "@/lib/utils";

/** Collected items. Click to select (then click an object), ⓘ to inspect. */
export function InventoryBar() {
  const { state, dispatch } = useGame();
  const [inspecting, setInspecting] = useState<ItemId | null>(null);
  const item = inspecting ? ITEMS[inspecting] : null;

  return (
    <section aria-label="Inventory" className="rounded-xl border bg-card p-3">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold">Inventory</h2>
        {state.selectedItem && (
          <p className="text-xs text-primary">Using {ITEMS[state.selectedItem].name}: click an object</p>
        )}
      </div>

      {state.inventory.length === 0 ? (
        <p className="text-sm text-muted-foreground">Empty. Search the room.</p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {state.inventory.map((id) => (
            <li key={id} className="flex items-center">
              <button
                onClick={() => dispatch({ type: "SELECT_ITEM", itemId: id })}
                aria-pressed={state.selectedItem === id}
                className={cn(
                  "flex h-11 cursor-pointer items-center gap-2 rounded-l-md border px-3 text-sm transition hover:bg-accent",
                  state.selectedItem === id && "border-primary bg-primary/15 ring-2 ring-primary",
                )}
              >
                <span aria-hidden>{ITEMS[id].icon}</span>
                {ITEMS[id].name}
              </button>
              <Button
                variant="outline"
                className="h-11 w-11 rounded-l-none border-l-0"
                aria-label={`Inspect ${ITEMS[id].name}`}
                onClick={() => setInspecting(id)}
              >
                <Info />
              </Button>
            </li>
          ))}
        </ul>
      )}

      {/* Inspect dialog */}
      <Dialog open={item !== null} onOpenChange={(open) => !open && setInspecting(null)}>
        <DialogContent>
          {item && (
            <DialogHeader>
              <div className="mb-2 text-5xl">{item.icon}</div>
              <DialogTitle>{item.name}</DialogTitle>
              <DialogDescription>{item.description}</DialogDescription>
            </DialogHeader>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
