// components/game/GameMenu.tsx
"use client";
import { useEffect, useRef, useState } from "react";
import { FolderOpen, Lightbulb, RotateCcw, Save } from "lucide-react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { SakugaButton, type SakugaButtonHandle } from "@/components/sakuga";
import { HINT_PENALTY, MAX_HINTS } from "@/game/data";
import { useGame } from "@/game/GameContext";
import { showBanner } from "./FeedbackBanner";

/** Short pause so the save feels like it did something (the write itself is instant). */
const SAVE_FEEDBACK_MS = 450;

/** Hint, Save, Load and Restart. Icons only below 1024px (each keeps an aria-label). */
export function GameMenu() {
  const { state, dispatch, saveManually, loadManualSave } = useGame();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const hintRef = useRef<SakugaButtonHandle>(null);
  const saveRef = useRef<SakugaButtonHandle>(null);
  const loadRef = useRef<SakugaButtonHandle>(null);
  const hintsLeft = MAX_HINTS - state.hintsUsed; // derived value: calculated, not stored

  // A hint was actually granted (the reducer may refuse): checkmark on the button.
  const lastHints = useRef(state.hintsUsed);
  useEffect(() => {
    if (state.hintsUsed > lastHints.current) hintRef.current?.done(`−${HINT_PENALTY}s`);
    lastHints.current = state.hintsUsed;
  }, [state.hintsUsed]);

  const save = () => {
    if (saving) return;
    setSaving(true);
    saveRef.current?.busy(true);
    setTimeout(() => {
      const ok = saveManually();
      setSaving(false);
      if (ok) {
        saveRef.current?.done("Saved");
        showBanner("success", "Progress saved", "You can load it any time.");
      } else {
        saveRef.current?.busy(false);
        showBanner("danger", "Save failed", "Storage is blocked in this browser.");
      }
    }, SAVE_FEEDBACK_MS);
  };

  const load = () => {
    if (loadManualSave()) {
      loadRef.current?.done("Loaded");
      showBanner("success", "Save loaded");
    } else {
      showBanner("danger", "No saved game", "Save first, then you can load it.");
    }
  };

  const restart = () => {
    dispatch({ type: "RESTART" });
    setConfirmOpen(false); // the Action button doesn't close the dialog by itself
  };

  return (
    <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
      <SakugaButton
        ref={hintRef}
        className="btn btn-secondary px-3 lg:px-4"
        disabled={hintsLeft === 0}
        title={`Costs ${HINT_PENALTY} seconds`}
        aria-label={`Hint, ${hintsLeft} left, costs ${HINT_PENALTY} seconds`}
        onClick={() => dispatch({ type: "USE_HINT" })}
      >
        <Lightbulb aria-hidden />
        <span className="hidden lg:inline">Hint</span>
        <span className="tabular-nums">({hintsLeft})</span>
      </SakugaButton>

      <SakugaButton ref={saveRef} className="btn btn-secondary px-3 lg:px-4" aria-label="Save game" onClick={save}>
        <Save aria-hidden />
        <span className="hidden lg:inline">{saving ? "Saving…" : "Save"}</span>
      </SakugaButton>

      <SakugaButton ref={loadRef} className="btn btn-secondary px-3 lg:px-4" aria-label="Load saved game" onClick={load}>
        <FolderOpen aria-hidden />
        <span className="hidden lg:inline">Load</span>
      </SakugaButton>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogTrigger
          render={<button type="button" aria-label="Restart game" className="btn btn-secondary px-3 lg:px-4" />}
        >
          <RotateCcw aria-hidden />
          <span className="hidden lg:inline">Restart</span>
        </AlertDialogTrigger>
        <AlertDialogContent className="rounded-lg bg-station ring-line">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-lg font-bold">Restart the mission?</AlertDialogTitle>
            <AlertDialogDescription className="text-muted">
              Your current progress will be lost (your manual save stays).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="border-line bg-navy/60">
            <AlertDialogCancel render={<button type="button" className="btn btn-secondary" />}>Keep playing</AlertDialogCancel>
            <button type="button" className="btn btn-danger-outline" onClick={restart}>
              Restart
            </button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
