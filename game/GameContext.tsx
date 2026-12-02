// game/GameContext.tsx
"use client";
import { createContext, useCallback, useContext, useEffect, useReducer, useState } from "react";
import { useInterval } from "@/hooks/useInterval";
import { createInitialState, gameReducer } from "./reducer";
import { AUTOSAVE_KEY, MANUAL_SAVE_KEY, clearSave, loadGame, saveGame } from "./storage";
import type { GameAction, GameState } from "./type";

interface GameContextValue {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
  hasAutosave: boolean;
  continueGame: () => void;
  saveManually: () => boolean;
  loadManualSave: () => boolean;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, undefined, () => createInitialState());
  const [hasAutosave, setHasAutosave] = useState(false);

  // localStorage only exists in the browser, so check it AFTER the first render.
  useEffect(() => {
    setHasAutosave(loadGame(AUTOSAVE_KEY) !== null);
  }, []);

  // Tick every second while playing. Pause (null) otherwise.
  useInterval(() => dispatch({ type: "TICK" }), state.status === "playing" ? 1000 : null);

  // Autosave on every change while playing. Delete it when the game ends.
  useEffect(() => {
    if (state.status === "playing") saveGame(AUTOSAVE_KEY, state);
    if (state.status === "won" || state.status === "lost") {
      clearSave(AUTOSAVE_KEY);
      setHasAutosave(false);
    }
  }, [state]);

  const continueGame = useCallback(() => {
    const saved = loadGame(AUTOSAVE_KEY);
    if (saved) dispatch({ type: "LOAD", state: saved });
    else dispatch({ type: "START" });
  }, []);

  const saveManually = useCallback(() => saveGame(MANUAL_SAVE_KEY, state), [state]);

  const loadManualSave = useCallback(() => {
    const saved = loadGame(MANUAL_SAVE_KEY);
    if (!saved) return false;
    dispatch({ type: "LOAD", state: saved });
    return true;
  }, []);

  return (
    <GameContext.Provider
      value={{ state, dispatch, hasAutosave, continueGame, saveManually, loadManualSave }}
    >
      {children}
    </GameContext.Provider>
  );
}

/** Custom hook: any component calls useGame() to read state or dispatch. */
export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used inside <GameProvider>");
  return ctx;
}
