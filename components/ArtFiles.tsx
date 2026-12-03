// components/ArtFiles.tsx
"use client";
import { createContext, useContext } from "react";
import type { ArtFileMap } from "@/lib/art-files";
import type { ImageSize } from "@/lib/image-size";

/** The art files that exist (with their pixel size), read on the server by lib/art-files.ts. */
const ArtFilesContext = createContext<ArtFileMap | null>(null);

export function ArtFilesProvider({ files, children }: { files: ArtFileMap; children: React.ReactNode }) {
  return <ArtFilesContext.Provider value={files}>{children}</ArtFilesContext.Provider>;
}

/** true when the file is known to exist (or when there's no provider, e.g. in tests). */
export function useArtExists(): (src: string) => boolean {
  const files = useContext(ArtFilesContext);
  return (src) => (files ? src in files : true);
}

/** The file's pixel size, or null when it doesn't exist / couldn't be read. */
export function useArtSize(): (src: string) => ImageSize | null {
  const files = useContext(ArtFilesContext);
  return (src) => files?.[src] ?? null;
}
