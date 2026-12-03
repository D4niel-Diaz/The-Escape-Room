// components/ArtImage.tsx
"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { ArtSlot } from "@/game/art";
import { cn } from "@/lib/utils";
import { useArtExists } from "./ArtFiles";

interface ArtImageProps {
  art: ArtSlot;
  /** Empty string for decoration (the default): all text is real HTML on top. */
  alt?: string;
  /** Fill the parent (which must be positioned). Otherwise uses the slot's width/height. */
  fill?: boolean;
  sizes?: string;
  priority?: boolean;
  className?: string;
  /** e.g. "object-right" to keep the character in frame. */
  imgClassName?: string;
}

/**
 * Every piece of artwork goes through this. A file that doesn't exist yet is never
 * requested (the server passes the list of real files), and one that fails to load
 * anyway falls back too: either way a navy gradient placeholder with the slot name.
 */
export function ArtImage({ art, alt = "", fill = true, sizes = "100vw", priority, className, imgClassName }: ArtImageProps) {
  const exists = useArtExists()(art.src);
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  // A server-rendered <img> can fail before React hydrates and attaches onError.
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  if (!exists || failed) {
    return (
      <div
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        className={cn(
          // Label in the top-right corner, so it never sits behind text laid over the art.
          "@container flex items-start justify-end bg-gradient-to-br from-station via-navy to-navy p-3",
          fill && "absolute inset-0",
          className,
        )}
      >
        <span className="label-caps hidden max-w-full truncate rounded-xs border border-dashed border-line px-3 py-2 text-muted @[12rem]:inline-block">
          Art slot · {art.slot}
        </span>
      </div>
    );
  }

  return (
    <Image
      ref={imgRef}
      src={art.src}
      alt={alt}
      sizes={sizes}
      priority={priority}
      draggable={false}
      onError={() => setFailed(true)}
      {...(fill ? { fill: true } : { width: art.width, height: art.height })}
      className={cn("select-none object-cover", className, imgClassName)}
    />
  );
}
