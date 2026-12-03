// components/game/Hotspot.tsx
"use client";
import type { Hotspot as HotspotData } from "@/game/type";
import { cn } from "@/lib/utils";
import { DoneBadge, LockBadge } from "./badges";

interface HotspotProps {
  hotspot: HotspotData;
  locked: boolean;
  /** Nothing left to find here (clue taken, puzzle solved or item used). */
  done: boolean;
  /** Name of the selected item, if the player is about to use one. */
  usingItem: string | null;
  debug: boolean;
  onClick: () => void;
}

/**
 * An invisible button over one object in the room picture. Its position is the
 * hotspot's CENTER (x, y) and size (w, h) in percent, so it scales with the image.
 * No game logic: it only receives props.
 */
export function Hotspot({ hotspot, locked, done, usingItem, debug, onClick }: HotspotProps) {
  const { x, y, w, h } = hotspot.position;
  const status = locked ? ", locked" : done ? ", searched" : "";

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={usingItem ? `Use ${usingItem} on ${hotspot.name}${status}` : `${hotspot.name}${status}`}
      data-targeting={usingItem ? "" : undefined}
      className="hotspot"
      style={{ left: `${x - w / 2}%`, top: `${y - h / 2}%`, width: `${w}%`, height: `${h}%` }}
    >
      {locked && <LockBadge className="absolute top-1.5 right-1.5" />}
      {done && <DoneBadge className="absolute top-1.5 right-1.5" />}

      {/* Name tag: appears on hover/keyboard focus (always on in debug mode). */}
      <span
        aria-hidden
        className={cn(
          "hotspot-tag pointer-events-none absolute top-full left-1/2 mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-xs bg-navy/90 px-2 py-1 text-xs font-semibold ring-1",
          debug ? "text-success ring-success" : "text-ink ring-orange",
        )}
      >
        {usingItem ? `Use on ${hotspot.name}` : hotspot.name}
        {debug && ` · x ${x} y ${y} · ${w}×${h}`}
      </span>
    </button>
  );
}
