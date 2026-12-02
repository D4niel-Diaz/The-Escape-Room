// app/page.tsx
import { Game } from "@/components/game/Game";
import { GameProvider } from "@/game/GameContext";

// A Server Component that renders Client Components.
export default function Home() {
  return (
    <GameProvider>
      <Game />
    </GameProvider>
  );
}
