# Technical Architecture

## Tech stack
| Tech | Why |
|---|---|
| Next.js 15 (App Router) | Required. `app/page.tsx` is a Server Component that renders the client-side game. |
| React 19 + TypeScript | Required. Union types make invalid IDs a compile error. |
| Tailwind CSS v4 | Fast, consistent styling and easy responsive classes (`sm:`, `lg:`). |
| shadcn/ui (Base UI) | Accessible Dialog, AlertDialog, Tooltip, Button and Sonner toasts. The code is copied into `components/ui`, so I own it and can change it. |
| Vitest | Fast unit tests for the pure game logic. |
| lucide-react | Icons (lock, timer, hint…) as React components |
| sonner | Toast queue behind the feedback banners |
| cn | Merges Tailwind classes (replaces clsx + tailwind-merge) |
| class-variance-authority | Button variants in `components/ui/button.tsx` (from shadcn) |
| tw-animate-css | Enter/exit animation classes used by the shadcn dialogs |
| next-themes | Needed by shadcn's Sonner wrapper; the theme is fixed to dark |
| shadcn | Provides `shadcn/tailwind.css`, imported in `globals.css` |
| `public/sakuga/progress.js` | The animated loading bar on the loading screen. From Sakuga VFX by Justin Finkelman ([gallery](https://sakuga-vfx.vercel.app/gallery/), [source](https://github.com/finktheartist/sakuga-vfx)), **MIT License**. It is one dependency-free file, used unchanged apart from a credit line at the top, and its licence is in `public/sakuga/LICENSE`. My code only calls `el.set(progress)` and waits for `sakuga:done`. `<sakuga-button>` is not from Sakuga: it is my own element in `components/sakuga/elements.ts`. |

No game engine, escape-room template or ready-made game logic is used: every rule is in `game/`.

## State management: `useReducer` + Context (no library)
- **One source of truth:** `GameState` in `GameProvider`.
- **One place for rules:** `gameReducer`. Every action is validated there, so the UI can't bypass a prerequisite.
- **Why not Redux or Zustand?** The state is small and used in one component tree. `useReducer` gives the same "actions → reducer" pattern with no extra dependency, and the reducer is a pure function that's easy to test.
- **Local UI state** (which dialog is open, digits being typed, switch positions) stays in components with `useState`, because nothing else needs it.

## Folder structure
```
app/              layout.tsx (providers, Toaster), page.tsx (entry), globals.css, theme.css
  error.tsx         error boundary: recovery screen if rendering crashes
game/             NO visual code: data + logic
  type.ts           all types (IDs, GameState, GameAction)
  data.ts           content: items, clues, puzzles, hotspots, hints, settings
  rules.ts          pure helpers: meetsAll, lockedReason, applyReward, getNextHint, formatTime
  reducer.ts        gameReducer: all game rules and validation
  storage.ts        localStorage save/load; parseState validates every save
  GameContext.tsx   Provider + useGame() + timer + autosave
  art.ts            artwork slots (files in public/art)
  assets.ts         files the loading screen preloads
  props.ts          decorative room props (no game logic)
  reducer.test.ts   unit tests
hooks/            useInterval (reusable timer hook), useAssetLoader (real loading progress)
lib/              art-files (which art files exist, server only), image-size (reads image sizes)
components/
  ui/               shadcn components
  entry/            EntryFlow, LoadingScreen (loading screen → landing page)
  game/             Game, StartScreen, Room, RoomProps, Hotspot, HotspotDialog,
                    InventoryBar, Journal, Timer, GameMenu, EndScreen, FeedbackToaster, FeedbackBanner
  puzzles/          Keypad, WirePanel, SwitchPanel, PuzzleRenderer
  sakuga/           <sakuga-button> custom element (busy / done states on buttons)
```

## Data flow
```
Player clicks → component calls dispatch(action)
             → gameReducer(oldState, action) returns newState
             → React re-renders every component that uses useGame()
```

## Data-driven design
Content is **data**, not code. A hotspot declares:
- `requires`: prerequisites (clue / solved puzzle / flag), each with an optional `message`
- `reveals`: a one-time reward when inspected
- `puzzleId`: opens a puzzle
- `acceptsItem`: what happens when an item is used on it

The reducer handles these generically, so **adding a puzzle or item means editing `type.ts` (the ID) and `data.ts`, not the logic.** A new puzzle *kind* also needs a component in `components/puzzles/` and a case in `PuzzleRenderer`.

Hints work the same way: each hint has optional `requires` and a `doneWhen`. `getNextHint` returns the first hint that is available and not done yet, so hints follow the player's progress.

## Dependency chain
```
Poster ─▶ note ─┐
Plaque ─▶ year ─┴▶ Keypad ─▶ UV Flashlight ─▶ Wall ─▶ wire order ─▶ Wire Panel
   ─▶ Fuse ─▶ Fuse Box ─▶ power-on ─▶ Terminal ─▶ switch pattern ─▶ Door Switches ─▶ WIN
```
Every hotspot, item and puzzle is part of this chain. The room props (`game/props.ts`) are scenery only.

## Rules that protect the game
- **`requires` + `lockedReason`** (`rules.ts`): every lock is checked in the reducer, and the first missing requirement explains itself (e.g. the powered door says you don't know the override code yet).
- **`WRONG_ANSWER_PENALTY`** (`data.ts`): each wrong answer costs 10 s, so guessing is costly. The switch panel blocks re-sending the same answer, and the keypad clears after each try.
- **`parseState`** (`storage.ts`): a save is only accepted if every ID and number is one the game could have produced. Anything else counts as "no save".
- **`app/error.tsx`**: if rendering ever crashes, it shows a recovery screen and deletes the autosave so "Continue" can't crash again.
- **Timer**: counts real elapsed time (`Date.now`), so background tabs and refreshes can't pause or slow it. Time spent away is subtracted on Continue.
- **End screen**: the game behind it is `inert`, so its buttons can't be clicked or reached with Tab.
- **Game over**: the reducer ignores every gameplay action unless the status is `playing`.

## Component communication
- Components **read** state with `useGame()` and **change** it only with `dispatch(action)`.
- Presentational components (`Hotspot`, `Keypad`, `WirePanel`, `SwitchPanel`) get data and callbacks through **props** and know nothing about the rules, so they're reusable.
- Side effects live outside the reducer:
  - Timer: `useInterval` in `GameProvider`
  - Autosave: `useEffect` in `GameProvider`
  - Toasts: `FeedbackToaster` watches `state.feedback.id`

## Type safety
- `ItemId`, `ClueId`, `PuzzleId`, `HotspotId` are string unions, so a typo is a compile error.
- `Record<ItemId, Item>` forces every item to be defined.
- `GameAction` is a discriminated union, so in each `case` TypeScript knows the exact payload.
- `parseState()` checks an unknown value and only returns a `GameState` if every field is valid.

## Server vs Client Components
`app/layout.tsx` and `app/page.tsx` are Server Components. `layout.tsx` reads the list of art files on the server (`lib/art-files.ts`, it uses `node:fs`) and passes it down. Everything that uses state, effects or `localStorage` is marked `"use client"`.
