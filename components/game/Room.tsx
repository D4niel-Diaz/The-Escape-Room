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
import { RoomProps } from "./RoomProps";

/** "Searched": nothing left to find (derived from the game state, nothing new is stored). */
function isDone(state: GameState, h: HotspotData) {
  const solved = h.puzzleId ? state.solvedPuzzles.includes(h.puzzleId) : false;
  return solved || state.usedOn.includes(h.id) || state.inspected.includes(h.id);
}

/**
 * Debug overlays from the URL:
 *   ?debug=hotspots                 hotspot outlines, labels and a cursor read-out
 *   ?debug=props                    dashed prop outlines with their ids
 *   ?debug=hotspots&debug=props     both (?debug=hotspots,props works too)
 */
function useRoomDebug() {
  const [debug, setDebug] = useState({ hotspots: false, props: false });
  useEffect(() => {
    const modes = new URLSearchParams(window.location.search).getAll("debug").flatMap((v) => v.split(","));
    setDebug({ hotspots: modes.includes("hotspots"), props: modes.includes("props") });
  }, []);
  return debug;
}

/** The room: artwork + invisible hotspot buttons. Decides what a click on an object does. */
export function Room() {
  const { state, dispatch } = useGame();
  const [openId, setOpenId] = useState<HotspotId | null>(null); // which dialog is open
  const [scrolled, setScrolled] = useState(false); // hides the "swipe" hint on phones
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const debug = useRoomDebug();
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
          data-debug-hotspots={debug.hotspots ? "" : undefined}
          onPointerMove={debug.hotspots || debug.props ? trackCursor : undefined}
          onPointerLeave={debug.hotspots || debug.props ? () => setCursor(null) : undefined}
        >
          {/* Layer order: 1 background, 2 decorative props, 3 vignette, 4 hotspots (+ badges, labels) */}
          <ArtImage art={ART.room} sizes={ROOM_IMAGE_SIZES} priority />
          <RoomProps debug={debug.props} />

          {/* Blackout layer: darkens the room until power returns, then flickers away */}
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-0 bg-navy/35",
              state.flags.includes("power-on") ? "power-restored opacity-0" : "opacity-100",
            )}
          />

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
              debug={debug.hotspots}
              onClick={() => handleClick(h)}
            />
          ))}

          {(debug.hotspots || debug.props) && (
            <p className="pointer-events-none absolute top-2 left-2 rounded-xs bg-navy/90 px-2 py-1 text-xs font-semibold text-success tabular-nums ring-1 ring-success">
              debug={[debug.hotspots && "hotspots", debug.props && "props"].filter(Boolean).join(",")} ·{" "}
              {cursor ? `x ${cursor.x}%  y ${cursor.y}%` : "move the pointer over the picture"}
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
