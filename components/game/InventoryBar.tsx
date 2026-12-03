// components/game/InventoryBar.tsx
"use client";
import { useState } from "react";
import { Hand, Search } from "lucide-react";
import { ArtImage } from "@/components/ArtImage";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { itemArt } from "@/game/art";
import { ITEMS } from "@/game/data";
import { useGame } from "@/game/GameContext";
import type { ItemId } from "@/game/type";
import { cn } from "@/lib/utils";
import { Collapsible } from "./Collapsible";

/** Slots shown in the bar (filled + empty), like the board. */
const SLOTS = 6;

/** Collected items. Click a slot to take the item in hand, then click an object in the room. */
export function InventoryBar() {
  const { state, dispatch } = useGame();
  const [inspecting, setInspecting] = useState<ItemId | null>(null);
  const item = inspecting ? ITEMS[inspecting] : null;
  const selected = state.selectedItem;
  const empty = Math.max(0, SLOTS - state.inventory.length);

  return (
    <section aria-labelledby="inventory-title" className="panel p-1.5 pr-3 lg:flex lg:h-full lg:items-center lg:overflow-hidden">
      <Collapsible
        label="inventory"
        toggleClassName="mt-0.5"
        header={
          <h2 id="inventory-title" className="angled-tag rounded-l-xs">
            Inventory
          </h2>
        }
        className="md:flex md:items-center md:gap-4 md:[&>div:first-child]:flex-none lg:w-full lg:min-w-0"
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 px-1.5 pt-3 pb-1.5 md:p-0 lg:flex-nowrap">
          <ul className="flex flex-wrap gap-2 lg:shrink-0 lg:flex-nowrap" aria-label="Items">
            {state.inventory.map((id) => {
              const isSelected = selected === id;
              return (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => dispatch({ type: "SELECT_ITEM", itemId: id })}
                    aria-pressed={isSelected}
                    aria-label={`${ITEMS[id].name}${isSelected ? ", in hand" : ""}`}
                    title={ITEMS[id].name}
                    className={cn(
                      "focus-ring relative block size-14 overflow-hidden rounded-xs bg-navy p-1 transition-[box-shadow,transform] duration-150 active:scale-[0.96]",
                      isSelected ? "shadow-glow" : "ring-1 ring-line hover:ring-orange",
                    )}
                  >
                    <span className="relative block size-full">
                      <ArtImage art={itemArt(ITEMS[id])} alt={ITEMS[id].name} sizes="56px" className="object-contain" />
                    </span>
                  </button>
                </li>
              );
            })}
            {Array.from({ length: empty }, (_, i) => (
              <li key={`empty-${i}`} aria-hidden className="size-14 rounded-xs bg-navy/70 ring-1 ring-line" />
            ))}
          </ul>

          {/* What the player is holding, and how to use it */}
          <div aria-live="polite" className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-2 text-sm lg:flex-nowrap">
            {selected ? (
              <>
                <p className="flex min-w-0 items-center gap-2 font-semibold">
                  <Hand aria-hidden className="size-4 text-orange" />
                  {ITEMS[selected].name} in hand · click an object
                </p>
                <button type="button" className="btn btn-secondary min-h-9 px-3" onClick={() => setInspecting(selected)}>
                  <Search aria-hidden /> Inspect
                </button>
              </>
            ) : (
              <p className="text-muted">
                {state.inventory.length === 0 ? "Your pockets are empty." : "Select an item, then click an object."}
              </p>
            )}
          </div>
        </div>
      </Collapsible>

      {/* Inspect dialog */}
      <Dialog open={item !== null} onOpenChange={(open) => !open && setInspecting(null)}>
        <DialogContent className="gap-0 overflow-hidden rounded-lg bg-navy p-0 ring-line sm:max-w-sm">
          {item && (
            <>
              <DialogTitle className="angled-tag justify-self-start text-base">{item.name}</DialogTitle>
              <div className="flex flex-col items-center gap-4 p-6 text-center">
                <span className="relative block size-36 rounded-md bg-station ring-1 ring-line">
                  <ArtImage art={itemArt(item)} alt={item.name} sizes="144px" className="object-contain p-3" />
                </span>
                <DialogDescription className="leading-relaxed text-ink/85">{item.description}</DialogDescription>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
