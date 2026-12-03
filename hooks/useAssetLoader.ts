"use client";
// hooks/useAssetLoader.ts
// ============================================================
// Loads the game's files and reports REAL progress from 0 to 1:
//   loaded weight / total weight (fonts + GAME_ASSETS).
// No simulated pacing: the Sakuga progress bar eases toward the value
// by itself, so jumps still read as a smooth fill.
//
// status "complete" means every file is in. The loading screen then
// waits for the bar's own "sakuga:done" event before moving on.
// On a failure the value stays below 1 and status is "error".
// ============================================================
import { useCallback, useEffect, useRef, useState } from "react";
import { getImageProps } from "next/image";
import { useArtExists } from "@/components/ArtFiles";
import { getLoadManifest, type Asset } from "@/game/assets";

export type LoadStatus = "loading" | "error" | "complete";

const ASSET_TIMEOUT_MS = 15000;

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
        if (asset.nextImageSizes) {
          // Same URLs next/image will use, so the real <img> hits the cache.
          const { props } = getImageProps({ src: asset.src, alt: "", fill: true, sizes: asset.nextImageSizes });
          img.sizes = props.sizes ?? asset.nextImageSizes;
          if (props.srcSet) img.srcset = props.srcSet;
          img.src = props.src;
        } else {
          img.src = asset.src;
        }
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
  const [progress, setProgress] = useState(0); // 0–1
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Art that doesn't exist yet (e.g. landing-hero) is skipped, not requested.
  const artExists = useArtExists();
  const artExistsRef = useRef(artExists);
  useEffect(() => {
    artExistsRef.current = artExists;
  });

  useEffect(() => {
    let cancelled = false;

    const manifest = getLoadManifest(attempt).filter(
      (asset) => asset.kind !== "image" || !asset.src.startsWith("/art/") || artExistsRef.current(asset.src),
    );
    const tasks = [
      { label: "fonts", weight: 1, optional: false, run: loadPageFonts },
      ...manifest.map((asset) => ({
        label: asset.src,
        weight: asset.weight ?? 1,
        optional: asset.optional ?? false,
        run: () => loadAsset(asset),
      })),
    ];
    const totalWeight = tasks.reduce((sum, t) => sum + t.weight, 0);
    let loadedWeight = 0;
    let failed = false;

    const settle = (weight: number) => {
      if (cancelled || failed) return;
      loadedWeight += weight;
      setProgress(loadedWeight / totalWeight);
      if (loadedWeight >= totalWeight) setStatus("complete");
    };

    for (const task of tasks) {
      withTimeout(task.run(), ASSET_TIMEOUT_MS, task.label).then(
        () => settle(task.weight),
        (error: unknown) => {
          // Optional files (artwork): a failure or timeout still counts as loaded.
          if (task.optional) return settle(task.weight);
          if (cancelled || failed) return;
          failed = true; // the value stays below 1
          setErrorMessage(error instanceof Error ? error.message : `Couldn't load ${task.label}`);
          setStatus("error");
        },
      );
    }

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  /** Starts loading again from 0. */
  const retry = useCallback(() => {
    setProgress(0);
    setErrorMessage(null);
    setStatus("loading");
    setAttempt((a) => a + 1);
  }, []);

  return { progress, status, errorMessage, retry };
}
