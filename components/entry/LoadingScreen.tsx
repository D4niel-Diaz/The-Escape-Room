"use client";
// components/entry/LoadingScreen.tsx
// ============================================================
// Full-screen loader over loading-bg.webp: the station emblem (SVG in
// code), rotating status text and the Sakuga progress bar.
//
// <sakuga-progress> comes from public/sakuga/progress.js (a plain script).
// We wait for customElements.whenDefined, feed it el.set(0–1) from the real
// loading progress, and only its "sakuga:done" event moves on (onDone).
// It draws its own percentage, so there is no separate % text here.
// ============================================================
import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { RotateCcw, TriangleAlert } from "lucide-react";
import { ArtImage } from "@/components/ArtImage";
import type { SakugaProgressElement } from "@/components/sakuga";
import { ART } from "@/game/art";
import type { LoadStatus } from "@/hooks/useAssetLoader";
import { cn } from "@/lib/utils";

const MESSAGES = [
  "Restoring backup power…",
  "Checking the locks…",
  "Hiding the clues…",
  "Scrambling the codes…",
  "Draining the backup oxygen…",
];

interface LoadingScreenProps {
  /** Real loading progress, 0 to 1. */
  progress: number;
  status: LoadStatus;
  errorMessage: string | null;
  /** true while fading out to the landing page */
  leaving: boolean;
  onRetry: () => void;
  /** The bar reached the end ("sakuga:done"). */
  onDone: () => void;
  /** The fade-out finished. */
  onFaded: () => void;
}

export function LoadingScreen({ progress, status, errorMessage, leaving, onRetry, onDone, onFaded }: LoadingScreenProps) {
  const [messageIndex, setMessageIndex] = useState(0);
  const [barReady, setBarReady] = useState(false);
  const [scriptFailed, setScriptFailed] = useState(false);
  const barRef = useRef<SakugaProgressElement>(null);
  const retryRef = useRef<HTMLButtonElement>(null);
  const onDoneRef = useRef(onDone);
  const failed = status === "error";

  useEffect(() => {
    onDoneRef.current = onDone;
  });

  // Rotate the status text while loading.
  useEffect(() => {
    if (status !== "loading") return;
    const id = setInterval(() => setMessageIndex((i) => (i + 1) % MESSAGES.length), 1400);
    return () => clearInterval(id);
  }, [status]);

  // 1. Wait until progress.js has defined the element before calling its methods.
  useEffect(() => {
    let alive = true;
    customElements.whenDefined("sakuga-progress").then(() => {
      if (alive) setBarReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  // 2. Feed it the real progress (0–1). On an error the value simply stays below 1.
  useEffect(() => {
    if (barReady) barRef.current?.set(progress);
  }, [barReady, progress]);

  // 3. Only the bar's own "sakuga:done" moves on to the landing page.
  useEffect(() => {
    const el = barRef.current;
    if (!barReady || !el) return;
    const handleDone = () => onDoneRef.current();
    el.addEventListener("sakuga:done", handleDone);
    return () => el.removeEventListener("sakuga:done", handleDone);
  }, [barReady]);

  // Keyboard users land straight on Retry when loading fails.
  useEffect(() => {
    if (failed || scriptFailed) retryRef.current?.focus();
  }, [failed, scriptFailed]);

  const retry = () => {
    barRef.current?.reset(); // back to 0 before loading again
    onRetry();
  };

  return (
    <div
      aria-busy={status === "loading"}
      onTransitionEnd={(e) => {
        if (leaving && e.target === e.currentTarget && e.propertyName === "opacity") onFaded();
      }}
      className={cn(
        "fixed inset-0 z-50 overflow-hidden bg-navy text-ink transition-opacity duration-500",
        leaving && "pointer-events-none opacity-0",
      )}
    >
      <Script src="/sakuga/progress.js" strategy="afterInteractive" onError={() => setScriptFailed(true)} />

      {/* Character seen from behind on the left; text panel on the right */}
      <ArtImage art={ART.loading} priority imgClassName="object-[25%_center]" />
      <div aria-hidden className="scrim-right absolute inset-0 max-md:hidden" />
      <div aria-hidden className="scrim-bottom absolute inset-0 md:hidden" />

      <div className="relative mx-auto flex h-full max-w-6xl items-end px-6 pb-6 md:items-center md:justify-end md:pb-0">
        <div className="w-full text-center md:w-[26rem]">
          <StationEmblem failed={failed} />

          {failed || scriptFailed ? (
            <div role="alert" className="mt-6 space-y-3">
              <p className="flex items-center justify-center gap-2 font-semibold text-danger">
                <TriangleAlert aria-hidden className="size-5" />
                {scriptFailed ? "The loading bar couldn't start." : "Some game files didn't load."}
              </p>
              <p className="text-sm text-muted">
                Check your connection and try again.
                {errorMessage && <span className="mt-1 block text-xs opacity-80">{errorMessage}</span>}
              </p>
              <button
                ref={retryRef}
                type="button"
                onClick={scriptFailed ? () => window.location.reload() : retry}
                className="btn btn-primary mt-2 min-h-12 px-6 text-base"
              >
                <RotateCcw aria-hidden />
                Retry
              </button>
            </div>
          ) : (
            // Fixed height so the text swap never moves anything.
            <p aria-hidden className="mt-6 h-6 text-lg font-semibold">
              <span key={status === "complete" ? "done" : messageIndex} className="status-in inline-block">
                {status === "complete" ? "All systems ready." : MESSAGES[messageIndex]}
              </span>
            </p>
          )}

          {/* The element's own box keeps ~70px above the bar for the cloud and ~95px below it
              for the ground and its % tag; the margins add breathing room around that. */}
          <sakuga-progress
            ref={barRef}
            label="Loading Station 9 game assets"
            done-label="Systems online"
            className="mx-auto mt-2 mb-4 block"
          />
        </div>
      </div>
    </div>
  );
}

/** Station emblem: a warning triangle with a power bolt, built in SVG. Text is HTML. */
function StationEmblem({ failed }: { failed: boolean }) {
  const tone = failed ? "stroke-danger" : "stroke-orange";
  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 120 104" aria-hidden className="w-20 sm:w-24" fill="none" strokeLinejoin="round" strokeLinecap="round">
        <path d="M60 6 114 98H6Z" className={tone} strokeWidth="6" />
        <path d="M60 30 92 86H28Z" className={tone} strokeOpacity="0.45" strokeWidth="3" />
        <path d="M64 44 52 64h12l-6 16 16-22H62l6-14Z" className={failed ? "fill-danger" : "fill-orange"} stroke="none" />
      </svg>
      <p className="mt-3 font-display text-sm font-bold uppercase tracking-[0.2em] text-ink/85">Research Station</p>
      {/* Same treatment as the "9" in the landing title */}
      <p className="font-display text-7xl font-black italic leading-none text-orange drop-shadow-[0_3px_0_var(--color-navy)]">
        9
      </p>
    </div>
  );
}
