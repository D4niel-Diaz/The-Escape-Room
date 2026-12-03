// components/game/RoomProps.tsx
"use client";
import { memo } from "react";
import Image from "next/image";
import { useArtSize } from "@/components/ArtFiles";
import { propSizes, ROOM_PROPS } from "@/game/props";
import type { RoomProp } from "@/game/type";
import { cn } from "@/lib/utils";

/** "back" props first, then "front" ones (stable within each group). */
const ORDERED: RoomProp[] = [
  ...ROOM_PROPS.filter((p) => (p.z ?? "back") === "back"),
  ...ROOM_PROPS.filter((p) => p.z === "front"),
];

/**
 * Decorative props over the room picture, in the same box as the background and hotspots.
 * Purely visual: aria-hidden, no pointer events, never focusable; clicks fall through to
 * the hotspots, which are drawn on top. Each box gets its aspect ratio from the file's real
 * size (read on the server), so nothing shifts when the images load; missing files are skipped.
 * Memoised: the room re-renders every second for the timer, the props never need to.
 */
export const RoomProps = memo(function RoomProps({ debug }: { debug: boolean }) {
  const artSize = useArtSize();

  return (
    <div aria-hidden className="room-props pointer-events-none absolute inset-0" data-debug-props={debug ? "" : undefined}>
      {ORDERED.map((prop) => {
        const size = artSize(prop.src);
        if (!size) return null; // file missing (or unreadable): skip it, don't request it
        return (
          <div
            key={prop.id}
            className="room-prop absolute"
            style={{ left: `${prop.x}%`, top: `${prop.y}%`, width: `${prop.w}%`, aspectRatio: `${size.width} / ${size.height}` }}
          >
            <Image
              src={prop.src}
              width={size.width}
              height={size.height}
              sizes={propSizes(prop.w)}
              alt=""
              aria-hidden="true"
              draggable={false}
              tabIndex={-1}
              className={cn("block size-full select-none", prop.flip && "-scale-x-100")}
            />
            {debug && (
              <span className="room-prop-tag">
                {prop.id} · x {prop.x} y {prop.y} w {prop.w}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
});
