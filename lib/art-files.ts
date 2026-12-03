// lib/art-files.ts
// Server only (uses node:fs; imported by app/layout.tsx): which artwork files exist in /public/art (read at build/render time).
// ArtImage uses this to show its placeholder without ever requesting a missing file,
// so a not-yet-added image causes no 404s or console errors.
import { readdirSync } from "node:fs";
import path from "node:path";

export function getArtFiles(): string[] {
  try {
    const dir = path.join(process.cwd(), "public", "art");
    return readdirSync(dir, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => "/" + path.relative(path.join(process.cwd(), "public"), path.join(entry.parentPath, entry.name)).split(path.sep).join("/"));
  } catch {
    return []; // no art folder yet: every slot shows its placeholder
  }
}
