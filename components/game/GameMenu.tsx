// components/game/GameMenu.tsx
"use client";
import { useState } from "react";
import { Lightbulb, RotateCcw, Save, Upload } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { HINT_PENALTY, MAX_HINTS } from "@/game/data";
import { useGame } from "@/game/GameContext";

/** Hint, Save, Load (outlined pills) and a quieter Restart. */
export function GameMenu() {
  const { state, dispatch, saveManually, loadManualSave } = useGame();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const hintsLeft = MAX_HINTS - state.hintsUsed; // derived value: calculated, not stored

  const restart = () => {
    dispatch({ type: "RESTART" });
    setConfirmOpen(false); // the Action button doesn't close the dialog by itself
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        className="chip"
        disabled={hintsLeft === 0}
        title={`Costs ${HINT_PENALTY} seconds`}
        aria-label={`Use a hint, ${hintsLeft} left, costs ${HINT_PENALTY} seconds`}
        onClick={() => dispatch({ type: "USE_HINT" })}
      >
        <Lightbulb aria-hidden />
        Hint
        <span className="font-display font-semibold tabular-nums text-paper">{hintsLeft}</span>
      </button>

      <button
        type="button"
        className="chip"
        aria-label="Save game"
        onClick={() =>
          saveManually() ? toast.success("Game saved.") : toast.error("Could not save (storage blocked?).")
        }
      >
        <Save aria-hidden /> Save
      </button>

      <button
        type="button"
        className="chip"
        aria-label="Load saved game"
        onClick={() => (loadManualSave() ? toast.success("Save loaded.") : toast.error("No saved game found."))}
      >
        <Upload aria-hidden /> Load
      </button>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogTrigger
          render={
            <button
              type="button"
              aria-label="Restart game"
              className="focus-ring inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm text-night-300 transition-colors hover:text-paper"
            />
          }
        >
          <RotateCcw aria-hidden className="size-4" /> Restart
        </AlertDialogTrigger>
        <AlertDialogContent className="rounded-card ring-night-700">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-xl font-semibold">Restart the mission?</AlertDialogTitle>
            <AlertDialogDescription className="text-night-300">
              Your current progress will be lost (your manual save stays).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="rounded-b-card">
            <AlertDialogCancel className="h-10 px-4">Keep playing</AlertDialogCancel>
            <AlertDialogAction className="h-10 bg-coral px-4 text-night-950 hover:bg-coral/85" onClick={restart}>
              Restart
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
