"use client";
// components/entry/EntryFlow.tsx
// ============================================================
// Loading screen → landing page.
//   loading   : loader only (also shown if a file fails, with Retry)
//   revealing : 300ms after 100%, the landing page appears underneath
//               while the loader fades out (0.5s)
//   landing   : loader removed; START GAME takes over from here
// The loader is a fixed overlay, so the landing page never shifts.
// ============================================================
import { useEffect, useState } from "react";
import { StartScreen } from "@/components/game/StartScreen";
import { useAssetLoader } from "@/hooks/useAssetLoader";
import { LoadingScreen } from "./LoadingScreen";

type Phase = "loading" | "revealing" | "landing";

const HOLD_AT_100_MS = 300;
const FADE_MS = 500;

export function EntryFlow() {
  const { progress, status, errorMessage, retry } = useAssetLoader();
  const [phase, setPhase] = useState<Phase>("loading");

  // Only a successful load moves on. An error keeps the loader up.
  useEffect(() => {
    if (status !== "complete") return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const reveal = setTimeout(() => setPhase("revealing"), HOLD_AT_100_MS);
    const done = setTimeout(() => setPhase("landing"), HOLD_AT_100_MS + (reducedMotion ? 0 : FADE_MS));
    return () => {
      clearTimeout(reveal);
      clearTimeout(done);
    };
  }, [status]);

  return (
    <>
      {phase !== "loading" && <StartScreen />}
      {phase !== "landing" && (
        <LoadingScreen
          progress={progress}
          status={status}
          errorMessage={errorMessage}
          leaving={phase === "revealing"}
          onRetry={retry}
        />
      )}
    </>
  );
}
