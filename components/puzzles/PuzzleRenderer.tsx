// components/puzzles/PuzzleRenderer.tsx
"use client";
import type { Puzzle } from "@/game/type";
import { CodeDial } from "./CodeDial";
import { Keypad } from "./Keypad";
import { WirePanel } from "./WirePanel";

interface PuzzleRendererProps {
  puzzle: Puzzle;
  onSubmit: (answer: string) => void;
}

/** Picks the right component for each puzzle "kind". */
export function PuzzleRenderer({ puzzle, onSubmit }: PuzzleRendererProps) {
  switch (puzzle.kind) {
    case "keypad":
      return <Keypad length={puzzle.answer.length} onSubmit={onSubmit} />;
    case "wires":
      return <WirePanel onSubmit={onSubmit} />;
    case "dial":
      return <CodeDial digits={puzzle.answer.length} onSubmit={onSubmit} />;
  }
}
