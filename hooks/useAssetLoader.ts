"use client";
// hooks/useAssetLoader.ts
// ============================================================
// Loads the game's files and reports a 0–100 progress value.
//
// How the number is calculated:
// 1. REAL progress = loaded weight / total weight (fonts + GAME_ASSETS).
// 2. SIMULATED progress grows in uneven steps over 2–4 seconds,
//    with small random pauses, so it never looks perfectly linear.
// 3. The bar shows the simulated value, but it may only run a little
//    ahead of real loading, and it can't reach 100% until every file
//    has loaded AND the screen has been visible for at least 1.5s.
// ============================================================
import { useCallback, useEffect, useState } from "react";
import { getLoadManifest, type Asset } from "@/game/assets";

export type LoadStatus = "loading" | "error" | "complete";

const MIN_VISIBLE_MS = 1500;
const SIMULATED_MS: [number, number] = [2000, 4000];
const ASSET_TIMEOUT_MS = 15000;
/** How far (share of the remaining gap) the bar may run ahead of real loading. */
const RUN_AHEAD = 0.6;

const rand = (min: number, max: number) => min + Math.random() * (max - min);

/** Rejects if the promise takes longer than `ms`. */
function withTimeout(promise: Promise<void>, ms: number, label: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const id = setTimeout(() => reject(new Error(`Timed out: ${label}`)), ms);
    promise.then(
      () => {
        clearTimeout(id);
        resolve();
      },
      (error: unknown) => {
        clearTimeout(id);
        reject(error);
      },
    );
  });
}

/** Loads one file, depending on its kind. */
function loadAsset(asset: Asset): Promise<void> {
  switch (asset.kind) {
    case "image":
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve();
        img.onerror = () => reject(new Error(`Couldn't load ${asset.src}`));
        img.src = asset.src;
      });
    case "audio":
      // fetch puts the file in the browser cache, so <audio> plays it instantly later.
      return fetch(asset.src).then((res) => {
        if (!res.ok) throw new Error(`Couldn't load ${asset.src}`);
        return res.blob().then(() => undefined);
      });
    case "font":
      return document.fonts.load(asset.src).then((faces) => {
        if (faces.length === 0) throw new Error(`Font not found: ${asset.src}`);
      });
  }
}

/** Waits for every font the page uses (including next/font fonts). */
function loadPageFonts(): Promise<void> {
  return "fonts" in document ? document.fonts.ready.then(() => undefined) : Promise.resolve();
}

export function useAssetLoader() {
  const [attempt, setAttempt] = useState(0);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const startedAt = performance.now();

    // ---------- 1. Real loading ----------
    const tasks = [
      { label: "fonts", weight: 1, run: loadPageFonts },
      ...getLoadManifest(attempt).map((asset) => ({
        label: asset.src,
        weight: asset.weight ?? 1,
        run: () => loadAsset(asset),
      })),
    ];
    const totalWeight = tasks.reduce((sum, t) => sum + t.weight, 0);
    let loadedWeight = 0;
    let failure: string | null = null;

    for (const task of tasks) {
      withTimeout(task.run(), ASSET_TIMEOUT_MS, task.label).then(
        () => {
          loadedWeight += task.weight;
        },
        (error: unknown) => {
          failure ??= error instanceof Error ? error.message : `Couldn't load ${task.label}`;
        },
      );
    }

    // ---------- 2. Simulated, slightly uneven pacing ----------
    const simulatedDuration = rand(...SIMULATED_MS);
    let simulated = 0;
    let shown = 0;

    const tick = () => {
      if (cancelled) return;

      // A file failed: freeze the bar where it is and show the error.
      if (failure) {
        setErrorMessage(failure);
        setStatus("error");
        return;
      }

      const interval = rand(60, 160);
      const paused = Math.random() < 0.12; // little hiccups feel more natural
      if (!paused) simulated += (interval / simulatedDuration) * 100 * rand(0.4, 1.6);

      // ---------- 3. Combine ----------
      const real = (loadedWeight / totalWeight) * 100;
      const allLoaded = loadedWeight >= totalWeight;
      const elapsed = performance.now() - startedAt;

      const ceiling = allLoaded ? 100 : real + (100 - real) * RUN_AHEAD;
      let target = Math.min(simulated, ceiling);
      if (!(allLoaded && elapsed >= MIN_VISIBLE_MS)) target = Math.min(target, 99);

      shown = Math.max(shown, target); // never goes backwards
      setProgress(Math.floor(shown));

      if (shown >= 100) {
        setStatus("complete");
        return;
      }
      timer = setTimeout(tick, interval);
    };

    timer = setTimeout(tick, 80);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [attempt]);

  /** Starts loading again from 0%. */
  const retry = useCallback(() => {
    setProgress(0);
    setErrorMessage(null);
    setStatus("loading");
    setAttempt((a) => a + 1);
  }, []);

  return { progress, status, errorMessage, retry };
}
