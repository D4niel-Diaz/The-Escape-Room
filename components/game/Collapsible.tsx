// components/game/Collapsible.tsx
"use client";
import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface CollapsibleProps {
  /** The always-visible header row (a tag, title, count…). */
  header: React.ReactNode;
  /** Accessible name for the toggle on phones. */
  label: string;
  defaultOpen?: boolean;
  className?: string;
  /** Extra classes for the phone-only toggle button (e.g. spacing). */
  toggleClassName?: string;
  children: React.ReactNode;
}

/**
 * On phones the body can be folded away with a toggle; from md up it is always open
 * and the toggle is hidden.
 */
export function Collapsible({ header, label, defaultOpen = true, className, toggleClassName, children }: CollapsibleProps) {
  const [open, setOpen] = useState(defaultOpen);
  const bodyId = useId();

  return (
    <div className={className}>
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">{header}</div>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          aria-label={`${open ? "Hide" : "Show"} ${label}`}
          onClick={() => setOpen((o) => !o)}
          className={cn("btn btn-secondary size-10 shrink-0 self-start p-0 md:hidden", toggleClassName)}
        >
          <ChevronDown aria-hidden className={cn("transition-transform duration-200", open && "rotate-180")} />
        </button>
      </div>
      <div id={bodyId} className={cn("min-h-0 flex-1", open ? "flex flex-col" : "hidden md:flex md:flex-col")}>
        {children}
      </div>
    </div>
  );
}
