// components/ArtFiles.tsx
"use client";
import { createContext, useContext } from "react";

/** The art files that exist, read on the server by lib/art-files.ts and passed down from the layout. */
const ArtFilesContext = createContext<ReadonlySet<string> | null>(null);

export function ArtFilesProvider({ files, children }: { files: string[]; children: React.ReactNode }) {
  return <ArtFilesContext.Provider value={new Set(files)}>{children}</ArtFilesContext.Provider>;
}

/** true when the file is known to exist (or when there's no provider, e.g. in tests). */
export function useArtExists(): (src: string) => boolean {
  const files = useContext(ArtFilesContext);
  return (src) => (files ? files.has(src) : true);
}
