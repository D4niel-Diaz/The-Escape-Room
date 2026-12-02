// components/game/StartScreen.tsx
"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GAME_DURATION, MAX_HINTS } from "@/game/data";
import { useGame } from "@/game/GameContext";

export function StartScreen() {
  const { dispatch, hasAutosave, continueGame } = useGame();

  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle className="text-3xl tracking-tight">Blackout at Station 9</CardTitle>
          <CardDescription>
            You wake up on the floor of a research lab. The power is out and the exit is sealed.
            Backup oxygen will last {GAME_DURATION / 60} minutes.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            <li>Click objects to inspect them and find clues.</li>
            <li>Select an item in your inventory, then click an object to use it.</li>
            <li>You have {MAX_HINTS} hints. Each one costs oxygen.</li>
            <li>Your progress is saved automatically.</li>
          </ul>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button className="h-10 flex-1" size="lg" onClick={() => dispatch({ type: "START" })}>
              New game
            </Button>
            {hasAutosave && (
              <Button className="h-10 flex-1" size="lg" variant="secondary" onClick={continueGame}>
                Continue
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
