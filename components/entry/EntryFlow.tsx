"use client";
// components/entry/EntryFlow.tsx
// ============================================================
// Loading screen → landing page. No timers: two events drive it.
//   loading   : loader only (also shown if a file fails, with Retry)
//   revealing : the bar fired "sakuga:done"; the landing page appears
//               underneath while the loader fades out
//   landing   : the fade finished (transitionend); loader removed
// The loader is a fixed overlay, so the landing page never shifts.
// ============================================================
import { useState } from "react";
import { StartScreen } from "@/components/game/StartScreen";
import { useAssetLoader } from "@/hooks/useAssetLoader";
import { LoadingScreen } from "./LoadingScreen";

type Phase = "loading" | "revealing" | "landing";

export function EntryFlow() {
  const { progress, status, errorMessage, retry } = useAssetLoader();
  const [phase, setPhase] = useState<Phase>("loading");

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
          onDone={() => setPhase((p) => (p === "loading" ? "revealing" : p))}
          onFaded={() => setPhase("landing")}
        />
      )}
    </>
  );
}
