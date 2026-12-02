// components/game/Hotspot.tsx
"use client";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { Hotspot as HotspotData } from "@/game/type";
import { cn } from "@/lib/utils";

interface HotspotProps {
  hotspot: HotspotData;
  locked: boolean;
  solved: boolean;
  itemSelected: boolean;
  onClick: () => void;
}

/** Shows one object. No game logic: it only receives props. */
export function Hotspot({ hotspot, locked, solved, itemSelected, onClick }: HotspotProps) {
  return (
    <Tooltip>
      {/* Base UI's TooltipTrigger renders a <button> itself */}
      <TooltipTrigger
        onClick={onClick}
        aria-label={`${hotspot.name}${locked ? " (locked)" : ""}${solved ? " (solved)" : ""}`}
        style={{ left: `${hotspot.position.x}%`, top: `${hotspot.position.y}%` }}
        className={cn(
          "absolute flex -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center gap-1 rounded-xl p-1.5 transition",
          "hover:scale-110 focus-visible:scale-110 focus-visible:outline-2 focus-visible:outline-primary",
          itemSelected && "animate-pulse cursor-crosshair",
        )}
      >
        <span className="relative flex size-11 items-center justify-center rounded-full border border-white/15 bg-black/50 text-2xl shadow-lg backdrop-blur sm:size-14 sm:text-3xl">
          {hotspot.icon}
          {locked && <span className="absolute -top-1 -right-1 text-xs">🔒</span>}
          {solved && <span className="absolute -top-1 -right-1 text-xs">✅</span>}
        </span>
        <span className="hidden rounded bg-black/60 px-1.5 text-[11px] text-white/80 sm:block">
          {hotspot.name}
        </span>
      </TooltipTrigger>
      <TooltipContent>{itemSelected ? `Use item on ${hotspot.name}` : hotspot.name}</TooltipContent>
    </Tooltip>
  );
}
