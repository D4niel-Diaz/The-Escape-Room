# Testing Approach & Edge Cases

## 1. Automated tests (`npm test`)
`game/reducer.test.ts` (31 tests) checks the game rules directly, with no UI:
- The full winning path ends in `won`; answers ignore spaces and letter case
- Correct answers are rejected when prerequisites are missing (no bypass): the keypad needs both the note and the plaque's year, the door needs power AND the terminal's code, and the locked message names what's missing
- A puzzle can't be solved twice
- Items: unowned items can't be selected, the selected item toggles, wrong items give an error, the fuse is consumed, the flashlight is kept, clues aren't duplicated
- Wrong answers are counted and cost 10 seconds each (anti brute-force), can cause a loss at 0 seconds, and answers to a locked puzzle cost nothing
- Timer: counts real seconds (several in one tick), 0 → `lost`, loading a running save with no time left ends it, ticks and clicks are ignored before start and after the end
- Hints: follow progress, cost time, are limited to 3, aren't charged twice, can cause a loss at 0 seconds
- Save/load: a save restores progress; corrupted saves, unknown ids, duplicates and out-of-range numbers are treated as no save; unknown fields are dropped

`app/error.tsx` is the safety net for anything the tests miss: if the game throws while rendering, it shows a "System failure" screen, deletes the autosave so "Continue" can't crash again, and offers a restart.

**Why test the reducer?** All rules live in one pure function, so testing it covers the important logic quickly.

## 2. Manual test checklist
Tick each one after trying it yourself. All 22 were run in the browser on 3 Dec 2026 (375 px phone emulation for #18, real Tab / Enter / Esc keys for #19 and #22).

| # | Scenario | Expected | ✓ |
|---|---|---|---|
| 1 | Click the desk before reading the poster | Error toast, no dialog | ✅ |
| 2 | Wrong keypad code | Error toast + dialog shakes, input clears, timer −10s | ✅ |
| 3 | Use the flashlight on the fuse box | "Doesn't do anything here", item deselected | ✅ |
| 4 | Click a selected item again | Deselects | ✅ |
| 5 | Inspect the poster twice | Clue appears once | ✅ |
| 6 | Connect two wires to one terminal | The first one is unplugged | ✅ |
| 7 | Submit wires before all are connected | Button disabled | ✅ |
| 8 | Click the terminal/door before power | "No power" error | ✅ |
| 9 | Use 3 hints | Button disabled, timer −90s | ✅ |
| 10 | Hint again without progress | Not charged again | ✅ |
| 11 | Let the timer reach 0 (set `GAME_DURATION = 10` temporarily) | "Mission failed / Oxygen has run out…", clicks ignored | ✅ |
| 12 | Win | Win screen with stats, autosave cleared | ✅ |
| 13 | Refresh mid-game, wait 20 s, Continue | Start screen shows "Continue", restores progress; the time spent away is subtracted | ✅ |
| 14 | Save → keep playing → Load | Back to the saved point | ✅ |
| 15 | Load with no save | "No saved game" | ✅ |
| 16 | Corrupt the save (DevTools → Application → Local Storage) | No Continue button, no crash | ✅ |
| 17 | Restart | Confirmation, then a fresh game | ✅ |
| 18 | Phone width (375px) | Everything visible, tap targets ≥ 44px | ✅ |
| 19 | Keyboard only (Tab / Enter / Esc) | All objects and dialogs usable | ✅ |
| 20 | Power on, then click the door before reading the terminal | Error toast: you don't know the override code | ✅ |
| 21 | Door switches: submit a wrong pattern, then click Engage again without changing it | Second click disabled, only −10s once | ✅ |
| 22 | Win or lose, then press Tab | Focus stays on the end screen; Save/Load/Hint behind it can't be reached | ✅ |

## 3. Known limitations / future improvements
- Only one room; could add more rooms with navigation
- Saves live in localStorage, so a player who edits a save with *valid* ids (e.g. gives themselves the fuse) can skip ahead. Without a server this can't be fully prevented; invalid or impossible values are rejected.
- Closing the tab doesn't pause the game: time away is subtracted on Continue (by design)
- The timer keeps running while a dialog is open (adds pressure, by design)
- No sound effects
- Only the game rules have automated tests; no UI tests yet (could add React Testing Library or Playwright)
