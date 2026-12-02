# Technical Architecture

> Rewrite this in your own words before submitting.

## Tech stack
| Tech | Why |
|---|---|
| Next.js 15 (App Router) | Required. `app/page.tsx` is a Server Component that renders the client-side game. |
| React 19 + TypeScript | Required. Union types make invalid IDs a compile error. |
| Tailwind CSS v4 | Fast, consistent styling and easy responsive classes (`sm:`, `lg:`). |
| shadcn/ui (Base UI) | Accessible Dialog, AlertDialog, Tooltip, Button, Progress and Sonner toasts. The code is copied into `components/ui`, so I own it and can change it. |
| Vitest | Fast unit tests for the pure game logic. |

## State management: `useReducer` + Context (no library)
- **One source of truth:** `GameState` in `GameProvider`.
- **One place for rules:** `gameReducer`. Every action is validated there, so the UI can't bypass a prerequisite.
- **Why not Redux or Zustand?** The state is small and used in one component tree. `useReducer` gives the same "actions → reducer" pattern with no extra dependency, and the reducer is a pure function that's easy to test.
- **Local UI state** (which dialog is open, digits being typed) stays in components with `useState`, because nothing else needs it.

## Folder structure
```
app/            layout.tsx (providers, Toaster), page.tsx (entry), globals.css
game/           NO visual code: data + logic
  type.ts         all types (IDs, GameState, GameAction)
  data.ts         content: items, clues, puzzles, hotspots, hints, settings
  rules.ts        pure helpers: meetsAll, applyReward, getNextHint, formatTime
  reducer.ts      gameReducer: all game rules and validation
  storage.ts      localStorage save/load with validation
  GameContext.tsx Provider + useGame() + timer + autosave
  reducer.test.ts unit tests
hooks/          useInterval (reusable timer hook)
components/
  ui/             shadcn components
  game/           Game, StartScreen, Room, Hotspot, HotspotDialog,
                  InventoryBar, Journal, Timer, GameMenu, EndScreen, FeedbackToaster
  puzzles/        Keypad, WirePanel, CodeDial, PuzzleRenderer
```

## Data flow
```
Player clicks → component calls dispatch(action)
             → gameReducer(oldState, action) returns newState
             → React re-renders every component that uses useGame()
```

## Data-driven design
Content is **data**, not code. A hotspot declares:
- `requires`: prerequisites (clue / solved puzzle / flag)
- `reveals`: a one-time reward when inspected
- `puzzleId`: opens a puzzle
- `acceptsItem`: what happens when an item is used on it

The reducer handles these generically, so **adding a puzzle or item means editing `data.ts`, not the logic.**

Hints work the same way: each hint has optional `requires` and a `doneWhen`. `getNextHint` returns the first hint that is available and not done yet, so hints follow the player's progress.

## Dependency chain
```
Poster ─▶ note ─┐
Plaque ─▶ year ─┴▶ Keypad ─▶ UV Flashlight ─▶ Wall ─▶ wire order ─▶ Wire Panel
   ─▶ Fuse ─▶ Fuse Box ─▶ power-on ─▶ Terminal ─▶ door code ─▶ Door Dial ─▶ WIN
```

## Component communication
- Components **read** state with `useGame()` and **change** it only with `dispatch(action)`.
- Presentational components (`Hotspot`, `Keypad`, `WirePanel`, `CodeDial`) get data and callbacks through **props** and know nothing about the rules, so they're reusable.
- Side effects live outside the reducer:
  - Timer: `useInterval` in `GameProvider`
  - Autosave: `useEffect` in `GameProvider`
  - Toasts: `FeedbackToaster` watches `state.feedback.id`

## Type safety
- `ItemId`, `ClueId`, `PuzzleId`, `HotspotId` are string unions, so a typo is a compile error.
- `Record<ItemId, Item>` forces every item to be defined.
- `GameAction` is a discriminated union, so in each `case` TypeScript knows the exact payload.
- `isValidState()` is a type guard that protects against corrupted saves.

## Server vs Client Components
`app/layout.tsx` and `app/page.tsx` are Server Components. Everything that uses state, effects or `localStorage` is marked `"use client"`.
