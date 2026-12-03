// components/game/FeedbackBanner.tsx
// ============================================================
// Angled sci-fi banners ("Panel unlocked!", "Access denied"),
// shown through Sonner so stacking, timing and dismiss come free.
// ============================================================
"use client";
import { Check, Info, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export type BannerTone = "success" | "danger" | "info";

const TONES = {
  success: {
    frame: "bg-success",
    glow: "drop-shadow-[0_0_14px_color-mix(in_srgb,var(--color-success)_55%,transparent)]",
    sheen: "from-success/25",
    rail: "bg-success/60",
    icon: "bg-success text-navy",
    title: "text-success",
    Icon: Check,
  },
  danger: {
    frame: "bg-danger",
    glow: "drop-shadow-[0_0_14px_color-mix(in_srgb,var(--color-danger)_55%,transparent)]",
    sheen: "from-danger/25",
    rail: "bg-danger/60",
    icon: "text-danger ring-[3px] ring-danger ring-inset",
    title: "text-danger",
    Icon: X,
  },
  info: {
    frame: "bg-orange",
    glow: "drop-shadow-[0_0_12px_color-mix(in_srgb,var(--color-orange)_45%,transparent)]",
    sheen: "from-orange/20",
    rail: "bg-orange/60",
    icon: "bg-orange text-navy",
    title: "text-orange",
    Icon: Info,
  },
} as const;

interface FeedbackBannerProps {
  tone: BannerTone;
  title: string;
  message?: string;
}

export function FeedbackBanner({ tone, title, message }: FeedbackBannerProps) {
  const t = TONES[tone];
  return (
    // The drop-shadow filter on the wrapper gives the clipped frame its glow.
    <div className={cn("w-[min(400px,calc(100vw-2rem))]", t.glow, tone === "danger" && "animate-shake")}>
      <div className={cn("chamfer p-[2px]", t.frame)}>
        <div className="chamfer relative flex items-center gap-4 overflow-hidden bg-navy px-5 py-3.5 [--cut:13px]">
          <div aria-hidden className={cn("pointer-events-none absolute inset-0 bg-gradient-to-r to-transparent", t.sheen)} />
          {/* Thin rails along the top and bottom edges, like the board's frames */}
          <span aria-hidden className={cn("absolute top-1.5 right-10 left-10 h-px", t.rail)} />
          <span aria-hidden className={cn("absolute right-16 bottom-1.5 left-16 h-px", t.rail)} />

          <span className={cn("relative flex size-10 shrink-0 items-center justify-center rounded-full", t.icon)}>
            <t.Icon aria-hidden className="size-5" strokeWidth={3} />
          </span>
          <div className="relative min-w-0">
            <p className={cn("font-display text-base font-bold italic leading-tight", t.title)}>{title}</p>
            {message && <p className="mt-1 text-sm leading-snug text-ink/90">{message}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Show a banner. Errors are announced assertively, the rest politely (Sonner handles live regions). */
export function showBanner(tone: BannerTone, title: string, message?: string) {
  toast.custom(() => <FeedbackBanner tone={tone} title={title} message={message} />, {
    duration: tone === "danger" ? 3200 : 3800,
  });
}
