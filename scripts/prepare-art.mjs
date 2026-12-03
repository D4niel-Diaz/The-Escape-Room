// scripts/prepare-art.mjs
// ============================================================
// Turns the source artwork into the exact slot files the UI uses
// (see game/art.ts). Run with:  node scripts/prepare-art.mjs
//
// Source PNGs live in art-src/ (or public/art/ as a fallback).
// Output: public/art/<slot>.webp and public/art/items/<item>.webp
// A missing source is skipped; the UI shows a placeholder for it.
// ============================================================
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const SOURCE_DIRS = ["art-src", "public/art"];
const OUT = "public/art";

/** slot file → source file name + target size */
const JOBS = [
  { out: "loading-bg.webp", src: "Red Emergency Airlock Encounter.png", width: 1920, height: 1080 },
  { out: "landing-hero.webp", src: "Blackout at Station 9.png", width: 1920, height: 1080 },
  { out: "room-bg.webp", src: "Red-Lit Industrial Bunker Control Room.png", width: 1920, height: 1080 },
  { out: "puzzle-wire-frame.webp", src: "Futuristic Empty Control Panel.png", width: 1600, height: 900 },
  { out: "success-bg.webp", src: "Stepping Into the Sunlight.png", width: 1920, height: 1080 },
  { out: "failure-bg.webp", src: "Cracked Gauge in Red Emergency Light.png", width: 1920, height: 1080 },
  { out: "items/uv-flashlight.webp", src: "Futuristic UV Flashlight with Violet Glow.png", width: 512, height: 512, contain: true },
  { out: "items/fuse.webp", src: "Stylized Glass Cartridge Fuse.png", width: 512, height: 512, contain: true },
];

function findSource(name) {
  for (const dir of SOURCE_DIRS) {
    const p = path.join(dir, name);
    if (existsSync(p)) return p;
  }
  return null;
}

mkdirSync(path.join(OUT, "items"), { recursive: true });

for (const job of JOBS) {
  const src = findSource(job.src);
  if (!src) {
    console.log(`skip  ${job.out.padEnd(26)} (no "${job.src}")`);
    continue;
  }
  const out = path.join(OUT, job.out);
  await sharp(src)
    .resize(job.width, job.height, {
      fit: job.contain ? "contain" : "cover",
      // Items keep their transparent background.
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .webp({ quality: job.contain ? 88 : 80, alphaQuality: 90 })
    .toFile(out);
  console.log(`done  ${job.out.padEnd(26)} ${job.width}x${job.height}`);
}
