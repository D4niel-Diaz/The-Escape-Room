# Blackout at Station 9 — Escape Room

An interactive escape room built with **Next.js (App Router), React and TypeScript**.
You wake up in a research lab during a power outage. Find clues, collect items, solve
three connected puzzles and restore power before the oxygen runs out.

- **Repository:** https://github.com/D4niel-Diaz/The-Escape-Room
- **Live demo:** https://the-escape-room-tau.vercel.app/

## Getting started
Requires **Node.js 22+**.
```bash
npm install
npm run dev     # http://localhost:3000
npm test        # unit tests for the game rules
npm run lint
npm run build   # production build
```

## How to play
1. Click objects in the room to inspect them. Clues go into the journal.
2. Locked objects (🔒) need something first.
3. Click an inventory item to take it in hand, then click an object to use it. With an item in hand, click **Inspect** to look at it.
4. Solve the puzzles and escape before the timer hits 00:00.
5. Hints are limited (3) and cost 30 seconds each.
6. Wrong puzzle answers cost 10 seconds each, so guessing codes is risky.

## Features (requirements → implementation)
| ID | Requirement | Where |
|---|---|---|
| ER-01 | Interactive environment | `components/game/Room.tsx`, `Hotspot.tsx`: 8 clickable objects, hidden clues |
| ER-02 | 3+ interconnected puzzles | Keypad → Wire panel → Door switches (`components/puzzles/`) |
| ER-03 | Inventory | `InventoryBar.tsx`: collect, inspect (Inspect button), select and use on objects |
| ER-04 | Unlocking by prerequisites | `requires` in `game/data.ts`, enforced in `game/reducer.ts` |
| ER-05 | Countdown timer | `hooks/useInterval.ts` + the `TICK` action, `Timer.tsx`; counts real seconds, so refreshing doesn't pause it |
| ER-06 | Limited hints | 3 hints that follow your progress, −30s each (`USE_HINT`, `getNextHint`) |
| ER-07 | Dynamic feedback | Banners for every action ("Access denied" when locked, "Incorrect" when wrong, found, solved), dialog shake and −10s on wrong answers, the room lights up when power returns |
| ER-08 | Win / lose | Escape through the door switches / the timer hits 0 → `EndScreen.tsx` |
| ER-09 | Save / restore / restart | Autosave + Continue, manual Save/Load, Restart with confirmation (`game/storage.ts`) |
| ER-10 | Custom components | `Keypad`, `WirePanel`, `SwitchPanel` |

## Design decisions
- **Theme and colors:** dark navy "power outage" palette with red emergency lighting that brightens (with a flicker) when power returns; orange for anything you can interact with; clues on a cream paper sheet so they stand out.
- **Layout:** room in the center, inventory below, journal on the right (stacks below on mobile).
- **Click-to-connect wires instead of drag-and-drop:** works the same with touch, mouse and keyboard, and needs no extra library.
- **Feedback:** every action gets a toast, so the player always knows why something did or didn't work.

## Documentation
- [Architecture & component structure](docs/ARCHITECTURE.md)
- [Testing approach & edge cases](docs/TESTING.md)
- [AI utilization log](docs/AI_LOG.md)

## Known limitations & improvements
See [TESTING.md § 3](docs/TESTING.md).
