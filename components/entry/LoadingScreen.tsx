"use client";
// components/entry/LoadingScreen.tsx
// ============================================================
// Full-screen loader: big percentage, matching progress bar,
// an animated combination dial, rotating status text, and an
// error state with a Retry button. Purely presentational: the
// numbers come from useAssetLoader (through EntryFlow).
// ============================================================
import { useEffect, useRef, useState } from "react";
import { RotateCcw, TriangleAlert } from "lucide-react";
import type { LoadStatus } from "@/hooks/useAssetLoader";
import { cn } from "@/lib/utils";

const MESSAGES = [
  "Checking the locks…",
  "Hiding the clues…",
  "Scrambling the codes…",
  "Cutting the power…",
  "Draining the backup oxygen…",
];

interface LoadingScreenProps {
  progress: number;
  status: LoadStatus;
  errorMessage: string | null;
  /** true while fading out to the landing page */
  leaving: boolean;
  onRetry: () => void;
}

export function LoadingScreen({ progress, status, errorMessage, leaving, onRetry }: LoadingScreenProps) {
  const [messageIndex, setMessageIndex] = useState(0);
  const retryRef = useRef<HTMLButtonElement>(null);
  const failed = status === "error";

  // Rotate the status text while loading.
  useEffect(() => {
    if (status !== "loading") return;
    const id = setInterval(() => setMessageIndex((i) => (i + 1) % MESSAGES.length), 1100);
    return () => clearInterval(id);
  }, [status]);

  // Keyboard users land straight on Retry when loading fails.
  useEffect(() => {
    if (failed) retryRef.current?.focus();
  }, [failed]);

  // Announce in 25% steps so screen readers aren't flooded.
  const announcement = failed
    ? ""
    : status === "complete"
      ? "Loading complete"
      : `Loading ${Math.floor(progress / 25) * 25} percent`;

  return (
    <div
      aria-busy={status === "loading"}
      className={cn(
        "entry-bg fixed inset-0 z-50 flex items-center justify-center px-4 text-paper transition-opacity duration-500",
        leaving && "pointer-events-none opacity-0",
      )}
    >
      <div className="w-full max-w-md text-center">
        <LockDial failed={failed} />

        <p className="mt-6 text-xs font-medium uppercase tracking-[0.3em] text-night-300">
          Station 9 · Emergency boot
        </p>

        {/* Visual counter (screen readers get the live region below instead) */}
        <p aria-hidden className="font-display text-[clamp(4.5rem,20vw,7.5rem)] font-semibold leading-none tabular-nums">
          {progress}
          <span className={failed ? "text-coral" : "text-lamp"}>%</span>
        </p>

        <div
          role="progressbar"
          aria-label="Loading the game"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          className="mt-6 h-3 overflow-hidden rounded-full bg-night-800 ring-1 ring-night-700"
        >
          <div
            className={cn(
              "h-full rounded-full transition-[width] duration-200 ease-out",
              failed ? "bg-coral" : "bg-gradient-to-r from-lamp to-coral",
            )}
            style={{ width: `${progress}%` }}
          />
        </div>

        {failed ? (
          <div role="alert" className="mt-6 space-y-3">
            <p className="flex items-center justify-center gap-2 font-medium text-coral">
              <TriangleAlert aria-hidden className="size-5" />
              Some game files didn&apos;t load.
            </p>
            <p className="text-sm text-night-300">
              Check your connection and try again.
              {errorMessage && <span className="mt-1 block font-mono text-xs opacity-80">{errorMessage}</span>}
            </p>
            <button
              ref={retryRef}
              type="button"
              onClick={onRetry}
              className="mt-2 inline-flex h-12 items-center gap-2 rounded-xl bg-lamp px-6 font-display text-lg font-semibold text-night-950 transition hover:bg-lamp-hover focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-paper active:translate-y-0.5"
            >
              <RotateCcw aria-hidden className="size-5" />
              Retry
            </button>
          </div>
        ) : (
          // Fixed height so the text swap never moves anything.
          <p aria-hidden className="mt-4 h-5 text-sm text-night-300">
            <span key={status === "complete" ? "done" : messageIndex} className="animate-in fade-in duration-300">
              {status === "complete" ? "All systems ready." : MESSAGES[messageIndex]}
            </span>
          </p>
        )}

        <p className="sr-only" aria-live="polite">
          {announcement}
        </p>
      </div>
    </div>
  );
}

/** The small animated element: a combination dial trying different numbers. */
function LockDial({ failed }: { failed: boolean }) {
  return (
    <div className="relative mx-auto size-28 sm:size-32">
      <div className={cn("glow-pulse absolute inset-2 rounded-full blur-2xl", failed ? "bg-coral/40" : "bg-lamp/35")} />
      <svg viewBox="0 0 120 120" aria-hidden className="relative size-full">
        <circle cx="60" cy="62" r="52" className="fill-night-900 stroke-night-700" strokeWidth="4" />
        <g className={cn(!failed && "dial-crack")}>
          <circle cx="60" cy="62" r="40" className="fill-night-800" />
          {Array.from({ length: 24 }, (_, i) => (
            <line
              key={i}
              x1="60"
              y1="26"
              x2="60"
              y2={i % 6 === 0 ? 34 : 30}
              className="stroke-paper"
              strokeOpacity={i % 6 === 0 ? 0.9 : 0.35}
              strokeWidth={i % 6 === 0 ? 2.5 : 1.5}
              strokeLinecap="round"
              transform={`rotate(${i * 15} 60 62)`}
            />
          ))}
          <circle cx="60" cy="62" r="13" className={failed ? "fill-coral" : "fill-lamp"} />
          <rect x="57" y="42" width="6" height="14" rx="3" className={failed ? "fill-coral" : "fill-lamp"} />
        </g>
        {/* Fixed marker the dial turns against */}
        <path d="M60 4 l6 9 h-12 z" className={failed ? "fill-coral" : "fill-lamp"} />
      </svg>
    </div>
  );
}
