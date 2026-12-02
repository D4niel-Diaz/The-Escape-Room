// components/game/Room.tsx
"use client";
import { useState } from "react";
import { HOTSPOTS } from "@/game/data";
import { useGame } from "@/game/GameContext";
import { meetsAll } from "@/game/rules";
import type { Hotspot as HotspotData, HotspotId } from "@/game/type";
import { cn } from "@/lib/utils";
import { Hotspot } from "./Hotspot";
import { HotspotDialog } from "./HotspotDialog";

/** The room scene. Decides what a click on an object does. */
export function Room() {
  const { state, dispatch } = useGame();
  const [openId, setOpenId] = useState<HotspotId | null>(null); // which dialog is open
  const powerOn = state.flags.includes("power-on");

  const handleClick = (hotspot: HotspotData) => {
    // If an item is selected, try to use it here.
    if (state.selectedItem) {
      dispatch({ type: "USE_ITEM_ON", hotspotId: hotspot.id });
      return;
    }
    // Otherwise inspect. The reducer gives the "locked" feedback.
    dispatch({ type: "INSPECT", hotspotId: hotspot.id });
    if (meetsAll(state, hotspot.requires)) setOpenId(hotspot.id);
  };

  return (
    <section
      aria-label="Laboratory room"
      className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border bg-gradient-to-b from-slate-800 to-slate-950 sm:aspect-video"
    >
      {/* Floor */}
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-b from-slate-900 to-black" />
      {/* Darkness: fades away when the power comes back */}
      <div
        className={cn(
          "pointer-events-none absolute inset-0 bg-black transition-opacity duration-1000",
          powerOn ? "opacity-0" : "opacity-50",
        )}
      />
      {/* Emergency light: red and blinking, green when the power is on */}
      <div
        className={cn(
          "pointer-events-none absolute top-2 left-1/2 h-2 w-24 -translate-x-1/2 rounded-full blur-sm",
          powerOn ? "bg-emerald-400" : "animate-pulse bg-red-500",
        )}
      />

      {HOTSPOTS.map((h) => (
        <Hotspot
          key={h.id}
          hotspot={h}
          locked={!meetsAll(state, h.requires)}
          solved={h.puzzleId ? state.solvedPuzzles.includes(h.puzzleId) : false}
          itemSelected={state.selectedItem !== null}
          onClick={() => handleClick(h)}
        />
      ))}

      <HotspotDialog hotspotId={openId} onClose={() => setOpenId(null)} />
    </section>
  );
}
