// game/assets.ts
// ============================================================
// The files the loading screen preloads before the landing page.
// Data only: the loading logic lives in hooks/useAssetLoader.ts.
// ============================================================

export type AssetKind = "image" | "audio" | "font";

export interface Asset {
  kind: AssetKind;
  /**
   * image / audio: a URL, e.g. "/images/room.jpg" (files in /public).
   * font: a CSS font shorthand, e.g. "700 1em 'My Font'" (for @font-face fonts).
   */
  src: string;
  /** How much this file counts toward the progress bar. Default 1. Give big files more. */
  weight?: number;
}

/**
 * Add real game files here and they'll be preloaded with real progress.
 * Example:
 *   { kind: "image", src: "/images/room.jpg", weight: 3 },
 *   { kind: "audio", src: "/sounds/unlock.mp3" },
 *
 * Fonts loaded with next/font (in app/layout.tsx) are waited for automatically.
 */
export const GAME_ASSETS: Asset[] = [];

/**
 * The list to load for one attempt.
 * Add `?failLoad` to the URL to make the FIRST attempt fail on purpose,
 * so you can test the error message and the Retry button.
 * Only call this in the browser (it reads window.location).
 */
export function getLoadManifest(attempt: number): Asset[] {
  const forceFail = attempt === 0 && new URLSearchParams(window.location.search).has("failLoad");
  return forceFail ? [...GAME_ASSETS, { kind: "image", src: "/__missing-asset__.png" }] : GAME_ASSETS;
}
