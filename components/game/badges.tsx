// components/game/badges.tsx
// The one lock badge and the one "done" badge, used on every hotspot (same spot, same size).
import { Check, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

const BASE =
  "pointer-events-none flex size-6 items-center justify-center rounded-full shadow-panel sm:size-7 [&_svg]:size-3.5 sm:[&_svg]:size-4";

/** Locked: navy disc, red ring, padlock. */
export function LockBadge({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn(BASE, "bg-navy text-danger ring-2 ring-danger", className)}>
      <Lock strokeWidth={2.5} />
    </span>
  );
}

/** Already searched: green disc with a check. */
export function DoneBadge({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn(BASE, "bg-success text-navy ring-2 ring-navy", className)}>
      <Check strokeWidth={3} />
    </span>
  );
}
