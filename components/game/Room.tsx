// components/game/Room.tsx
"use client";
import { useEffect, useState } from "react";
import { ChevronsLeftRight } from "lucide-react";
import { ArtImage } from "@/components/ArtImage";
import { ART } from "@/game/art";
import { ROOM_IMAGE_SIZES } from "@/game/assets";
import { HOTSPOTS, ITEMS } from "@/game/data";
import { useGame } from "@/game/GameContext";
import { meetsAll } from "@/game/rules";
import type { GameState, Hotspot as HotspotData, HotspotId } from "@/game/type";
import { cn } from "@/lib/utils";
import { Hotspot } from "./Hotspot";
import { HotspotDialog } from "./HotspotDialog";
import { isLowOxygen } from "./oxygen";

/** "Searched": nothing left to find (derived from the game state, nothing new is stored). */
function isDone(state: GameState, h: HotspotData) {
  const solved = h.puzzleId ? state.solvedPuzzles.includes(h.puzzleId) : false;
  return solved || state.usedOn.includes(h.id) || state.inspected.includes(h.id);
}

/** ?debug=hotspots in the URL turns on outlines, labels and a cursor read-out. */
function useHotspotDebug() {
  const [debug, setDebug] = useState(false);
  useEffect(() => {
    setDebug(new URLSearchParams(window.location.search).get("debug") === "hotspots");
  }, []);
  return debug;
}

/** The room: artwork + invisible hotspot buttons. Decides what a click on an object does. */
export function Room() {
  const { state, dispatch } = useGame();
  const [openId, setOpenId] = useState<HotspotId | null>(null); // which dialog is open
  const [scrolled, setScrolled] = useState(false); // hides the "swipe" hint on phones
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const debug = useHotspotDebug();
  const usingItem = state.selectedItem ? ITEMS[state.selectedItem].name : null;
  const low = isLowOxygen(state.timeLeft);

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

  // Debug read-out: cursor position in % of the picture, to copy into HOTSPOTS in game/data.ts.
  const trackCursor = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setCursor({
      x: Math.round(((e.clientX - r.left) / r.width) * 1000) / 10,
      y: Math.round(((e.clientY - r.top) / r.height) * 1000) / 10,
    });
  };

  return (
    <section aria-label="Laboratory room" className="panel relative p-1.5">
      {/* Phones: the room keeps its 16:9 shape at ≥ 720px and scrolls sideways. */}
      <div
        className="overflow-x-auto overscroll-x-contain rounded-sm md:overflow-visible"
        onScroll={() => setScrolled(true)}
      >
        <div
          className="relative aspect-video min-w-[720px] overflow-hidden rounded-sm bg-navy md:min-w-0"
          data-debug-hotspots={debug ? "" : undefined}
          onPointerMove={debug ? trackCursor : undefined}
          onPointerLeave={debug ? () => setCursor(null) : undefined}
        >
          <ArtImage art={ART.room} sizes={ROOM_IMAGE_SIZES} priority />

          {/* Low oxygen: red vignette breathing over the room */}
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-0 transition-opacity duration-700",
              low ? "opacity-100" : "opacity-0",
            )}
          >
            <div className="vignette-pulse absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,color-mix(in_srgb,var(--color-danger)_55%,transparent)_100%)]" />
          </div>

          {HOTSPOTS.map((h) => (
            <Hotspot
              key={h.id}
              hotspot={h}
              locked={!meetsAll(state, h.requires)}
              done={isDone(state, h)}
              usingItem={usingItem}
              debug={debug}
              onClick={() => handleClick(h)}
            />
          ))}

          {debug && (
            <p className="pointer-events-none absolute top-2 left-2 rounded-xs bg-navy/90 px-2 py-1 text-xs font-semibold text-success tabular-nums ring-1 ring-success">
              debug=hotspots · {cursor ? `x ${cursor.x}%  y ${cursor.y}%` : "move the pointer over the picture"}
            </p>
          )}
        </div>
      </div>

      {!scrolled && (
        <p
          aria-hidden
          className="pointer-events-none absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-navy/85 px-3 py-1.5 text-xs font-semibold text-ink ring-1 ring-line md:hidden"
        >
          <ChevronsLeftRight className="size-4 text-orange" />
          Swipe to look around
        </p>
      )}

      <HotspotDialog hotspotId={state.status === "playing" ? openId : null} onClose={() => setOpenId(null)} />
    </section>
  );
}
