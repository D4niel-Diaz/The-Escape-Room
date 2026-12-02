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
import { Button } from "@/components/ui/button";
import { HINT_PENALTY, MAX_HINTS } from "@/game/data";
import { useGame } from "@/game/GameContext";

/** Hint, Save, Load and Restart buttons. */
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
      <Button
        variant="outline"
        size="sm"
        disabled={hintsLeft === 0}
        title={`Costs ${HINT_PENALTY} seconds`}
        onClick={() => dispatch({ type: "USE_HINT" })}
      >
        <Lightbulb /> Hint ({hintsLeft})
      </Button>

      <Button
        variant="outline"
        size="sm"
        aria-label="Save game"
        onClick={() =>
          saveManually() ? toast.success("Game saved.") : toast.error("Could not save (storage blocked?).")
        }
      >
        <Save /> <span className="hidden sm:inline">Save</span>
      </Button>

      <Button
        variant="outline"
        size="sm"
        aria-label="Load saved game"
        onClick={() =>
          loadManualSave() ? toast.success("Save loaded.") : toast.error("No saved game found.")
        }
      >
        <Upload /> <span className="hidden sm:inline">Load</span>
      </Button>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogTrigger
          render={<Button variant="destructive" size="sm" aria-label="Restart game" />}
        >
          <RotateCcw /> <span className="hidden sm:inline">Restart</span>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Restart the mission?</AlertDialogTitle>
            <AlertDialogDescription>
              Your current progress will be lost (your manual save stays).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={restart}>Restart</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
