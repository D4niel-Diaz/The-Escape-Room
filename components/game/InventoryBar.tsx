// components/game/InventoryBar.tsx
"use client";
import { useState } from "react";
import { Info } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ITEMS } from "@/game/data";
import { useGame } from "@/game/GameContext";
import type { ItemId } from "@/game/type";
import { cn } from "@/lib/utils";
import { ItemArt } from "./illustrations";

const POCKETS = Object.keys(ITEMS).length;

/** Collected items. Click a tile to select it (then click an object), (i) to inspect. */
export function InventoryBar() {
  const { state, dispatch } = useGame();
  const [inspecting, setInspecting] = useState<ItemId | null>(null);
  const item = inspecting ? ITEMS[inspecting] : null;

  return (
    <section aria-labelledby="inventory-title" className="surface-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="inventory-title" className="font-display text-lg font-semibold">
          Inventory
        </h2>
        <p aria-live="polite" className={cn("tag", state.selectedItem ? "text-lamp" : "text-night-300")}>
          {state.selectedItem
            ? `In hand: ${ITEMS[state.selectedItem].name} · pick an object`
            : state.inventory.length > 0 && "Select an item, then an object"}
        </p>
      </div>

      {state.inventory.length === 0 ? (
        <div className="mt-4 flex items-center gap-4">
          <div aria-hidden className="flex gap-2">
            {Array.from({ length: POCKETS }, (_, i) => (
              <span key={i} className="size-14 rounded-tile border-2 border-dashed border-night-700" />
            ))}
          </div>
          <p className="text-sm leading-relaxed text-night-300">Your pockets are empty.</p>
        </div>
      ) : (
        <ul className="mt-4 flex flex-wrap gap-3">
          {state.inventory.map((id) => {
            const selected = state.selectedItem === id;
            return (
              <li key={id} className="flex">
                <button
                  type="button"
                  onClick={() => dispatch({ type: "SELECT_ITEM", itemId: id })}
                  aria-pressed={selected}
                  className={cn(
                    "focus-ring relative z-0 flex items-center gap-3 rounded-l-tile bg-night-800 py-2 pr-4 pl-2 text-left ring-1 ring-night-700 transition-[box-shadow,background-color,transform] duration-150 active:scale-[0.97]",
                    selected ? "z-10 bg-lamp/15 ring-2 ring-lamp" : "hover:ring-night-300",
                  )}
                >
                  <span className="flex size-12 items-center justify-center rounded-[0.625rem] bg-night-950/60 p-1.5">
                    <ItemArt id={id} />
                  </span>
                  <span>
                    <span className="block font-display text-base font-semibold leading-tight">{ITEMS[id].name}</span>
                    <span className={cn("tag mt-1 block", selected ? "text-lamp" : "text-night-300")}>
                      {selected ? "In hand" : "Use"}
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  aria-label={`Inspect ${ITEMS[id].name}`}
                  onClick={() => setInspecting(id)}
                  className="focus-ring -ml-px flex w-11 items-center justify-center rounded-r-tile bg-night-800 text-night-300 ring-1 ring-night-700 transition-colors hover:text-paper"
                >
                  <Info aria-hidden className="size-4 text-lamp" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {/* Inspect dialog */}
      <Dialog open={item !== null} onOpenChange={(open) => !open && setInspecting(null)}>
        <DialogContent className="rounded-card ring-night-700">
          {item && (
            <DialogHeader className="items-center text-center">
              <span className="mb-2 flex size-24 items-center justify-center rounded-card bg-night-800 p-4 ring-1 ring-night-700">
                <ItemArt id={item.id} />
              </span>
              <DialogTitle className="font-display text-xl font-semibold">{item.name}</DialogTitle>
              <DialogDescription className="leading-relaxed text-night-300">{item.description}</DialogDescription>
            </DialogHeader>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
