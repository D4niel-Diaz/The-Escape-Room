// components/game/EndScreen.tsx
"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GAME_DURATION } from "@/game/data";
import { useGame } from "@/game/GameContext";
import { formatTime } from "@/game/rules";

/** Overlay shown when the game is won or lost. */
export function EndScreen() {
  const { state, dispatch } = useGame();
  const won = state.status === "won";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="end-title"
      className="fixed inset-0 z-50 flex animate-in items-center justify-center bg-black/80 p-4 backdrop-blur-sm fade-in"
    >
      <Card className="w-full max-w-md animate-in text-center zoom-in-95">
        <CardHeader>
          <div className="text-6xl">{won ? "🚀" : "💀"}</div>
          <CardTitle id="end-title" className="text-2xl">
            {won ? "You escaped!" : "Oxygen depleted"}
          </CardTitle>
          <CardDescription>
            {won
              ? "The blast door opens and fresh air rushes in."
              : "The lights fade as the last of the oxygen runs out."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <dl className="grid grid-cols-3 gap-2 text-sm">
            <div>
              <dt className="text-muted-foreground">Time used</dt>
              <dd className="font-mono">{formatTime(GAME_DURATION - state.timeLeft)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Hints</dt>
              <dd className="font-mono">{state.hintsUsed}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Mistakes</dt>
              <dd className="font-mono">{state.wrongAttempts}</dd>
            </div>
          </dl>
          <Button size="lg" className="h-10 w-full" autoFocus onClick={() => dispatch({ type: "RESTART" })}>
            Play again
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
