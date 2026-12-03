// game/GameContext.tsx
"use client";
import { createContext, useCallback, useContext, useEffect, useReducer, useState, useRef} from "react";
import { useInterval } from "@/hooks/useInterval";
import { createInitialState, gameReducer } from "./reducer";
import { AUTOSAVE_KEY, MANUAL_SAVE_KEY, clearSave, loadGame, saveGame, secondsSinceSave } from "./storage";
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

  // Count REAL seconds (Date.now), not interval calls: browsers slow down timers in
  // background tabs, so counting calls would drift. Checking every 250 ms keeps it smooth.
  const lastTickAt = useRef<number | null>(null);
  useEffect(() => {
    lastTickAt.current = state.status === "playing" ? Date.now() : null;
  }, [state.status]);

  useInterval(() => {
    if (lastTickAt.current === null) return;
    const seconds = Math.floor((Date.now() - lastTickAt.current) / 1000);
    if (seconds > 0) {
      lastTickAt.current += seconds * 1000; // keep the leftover milliseconds
      dispatch({ type: "TICK", seconds });
    }
  }, state.status === "playing" ? 250 : null);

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
    if (!saved) {
      dispatch({ type: "START" });
      return;
    }
    // The station doesn't wait: time spent away (refresh, closed tab) still counts.
    const away = saved.status === "playing" ? secondsSinceSave(AUTOSAVE_KEY) : 0;
    dispatch({ type: "LOAD", state: { ...saved, timeLeft: Math.max(0, saved.timeLeft - away) } });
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
