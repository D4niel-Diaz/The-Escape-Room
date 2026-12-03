"use client";
// app/error.tsx
// Next.js error boundary for the page: if anything in the game throws while rendering,
// this screen replaces it instead of the blank "Application error" page.
// The autosave is deleted first, so a bad save can't crash the game again on "Continue".
import { useEffect } from "react";
import { RotateCcw, TriangleAlert } from "lucide-react";
import { AUTOSAVE_KEY, clearSave } from "@/game/storage";

export default function GameError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    clearSave(AUTOSAVE_KEY);
    console.error(error); // keep the real error visible in DevTools
  }, [error]);

  return (
    <main className="flex min-h-dvh items-center justify-center bg-navy p-6 text-ink">
      <div role="alert" className="panel w-full max-w-md p-6 text-center">
        <TriangleAlert aria-hidden className="mx-auto size-10 text-danger" />
        <h1 className="mt-4 font-display text-2xl font-bold">System failure</h1>
        <p className="mt-2 text-muted">
          Something went wrong and the game had to stop. Your autosave was cleared so this doesn&apos;t happen again
          (your manual save is kept).
        </p>
        <button type="button" autoFocus onClick={reset} className="btn btn-primary mt-6 min-h-12 px-6 text-base">
          <RotateCcw aria-hidden /> Restart the game
        </button>
      </div>
    </main>
  );
}
