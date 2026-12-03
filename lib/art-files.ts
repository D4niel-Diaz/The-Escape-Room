// lib/art-files.ts
// Server only (uses node:fs; imported by app/layout.tsx): which artwork files exist in
// /public/art, with their pixel size (read at build/render time).
// - ArtImage uses the list to show its placeholder without ever requesting a missing file,
//   so a not-yet-added image causes no 404s or console errors.
// - RoomProps uses the sizes to reserve each prop's exact box before it loads (no layout shift).
import { readdirSync } from "node:fs";
import path from "node:path";
import { type ImageSize, readImageSize } from "./image-size";

/** "/art/…" path → its size (null when the header couldn't be read). */
export type ArtFileMap = Record<string, ImageSize | null>;

export function getArtFiles(): ArtFileMap {
  try {
    const publicDir = path.join(process.cwd(), "public");
    const files: ArtFileMap = {};
    for (const entry of readdirSync(path.join(publicDir, "art"), { recursive: true, withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const full = path.join(entry.parentPath, entry.name);
      files["/" + path.relative(publicDir, full).split(path.sep).join("/")] = readImageSize(full);
    }
    return files;
  } catch {
    return {}; // no art folder yet: every slot shows its placeholder
  }
}
