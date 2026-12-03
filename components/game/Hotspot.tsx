// components/game/Hotspot.tsx
"use client";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { Hotspot as HotspotData } from "@/game/type";
import { cn } from "@/lib/utils";
import { DoneBadge, LockBadge } from "./illustrations";

/** Where an object sits in the scene, in % of the room. */
export interface SceneBox {
  left: number;
  top: number;
  width: number;
  height: number;
  /** Where the name tag goes: under the object (default), above it, or inside near its bottom. */
  label?: "top" | "bottom" | "inside";
}

interface HotspotProps {
  hotspot: HotspotData;
  box: SceneBox;
  locked: boolean;
  /** Nothing left to find here (clue taken, puzzle solved or item used). */
  done: boolean;
  /** Name of the selected item, if the player is about to use one. */
  usingItem: string | null;
  onClick: () => void;
}

/**
 * The clickable area over one object in the room picture.
 * No game logic and no art (RoomScene draws the objects): it only receives props.
 */
export function Hotspot({ hotspot, box, locked, done, usingItem, onClick }: HotspotProps) {
  const state = locked ? "locked" : done ? "searched" : "unsearched";

  return (
    <Tooltip>
      {/* Base UI's TooltipTrigger renders a <button> itself */}
      <TooltipTrigger
        onClick={onClick}
        aria-label={`${hotspot.name}${locked ? ", locked" : ""}${done ? ", searched" : ""}`}
        data-state={state}
        data-targeting={usingItem ? "" : undefined}
        style={{ left: `${box.left}%`, top: `${box.top}%`, width: `${box.width}%`, height: `${box.height}%` }}
        className="room-object"
      >
        {locked && <LockBadge className="room-badge absolute" />}
        {done && <DoneBadge className="room-badge absolute" />}

        {/* Name tag. Its size follows the room's width (cqw), so tags never bump into each other.
            A lamp dot marks objects you haven't searched yet. */}
        <span
          className={cn(
            "room-tag pointer-events-none absolute left-1/2 hidden -translate-x-1/2 items-center gap-[0.5em] whitespace-nowrap rounded-full bg-night-950/85 ring-1 ring-night-700 sm:flex",
            box.label === "top" && "bottom-full mb-[0.6cqw]",
            box.label === "inside" && "bottom-[1.2cqw]",
            (box.label === undefined || box.label === "bottom") && "top-full mt-[0.6cqw]",
            state === "unsearched" ? "text-paper" : "text-night-300",
          )}
        >
          {state === "unsearched" && <span aria-hidden className="size-[0.55em] rounded-full bg-lamp" />}
          {hotspot.name}
        </span>
      </TooltipTrigger>
      <TooltipContent>{usingItem ? `Use ${usingItem} on ${hotspot.name}` : hotspot.name}</TooltipContent>
    </Tooltip>
  );
}
