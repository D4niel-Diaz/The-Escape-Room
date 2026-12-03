# 6. AI Utilization

> Lines marked ✍️ are for **me** to finish in my own words: what I actually thought, checked and learned.
> Everything else is a factual record of what was built and what the AI suggested.
> Search the file for ✍️ before submitting; none may be left.

---

## 6.1 Requirements analysis
**How I read the brief.** The brief has ten functional requirements (ER-01 to ER-10), plus the technical ones (T-01 to T-10).

**Dependencies I found:**
- ER-04 (unlocking) needs ER-01 (clues to find) and ER-03 (items to use).
- ER-02 (connected puzzles) is built on ER-04: each puzzle is locked until the previous step is done.
- ER-05 (timer), ER-06 (hints) and ER-09 (save/load) all read and write the same game state, so the state shape had to come first.

**How I split the work** (the order of the early commits):
1. Types (`game/type.ts`)
2. Game content (`game/data.ts`)
3. Rules, reducer, timer and save system
4. Room, puzzles, inventory, hints and end screens
5. Unit tests
6. Docs
7. UI design and artwork

**Prioritising.** The rules came before the visuals, because every screen depends on them and they can be tested without a UI.

 _How I used AI to clarify the brief (which questions I asked), and anything I misunderstood at first._

## 6.2 UI/UX decisions
- **Layout:** the room is the main area. On desktop the clues sit on the right and the inventory under the room, all on one screen. On tablet and phone everything stacks, in the same order as the Tab order.
- **Colours:** dark navy "power outage" background, red emergency lighting, and orange for anything you can interact with (buttons, hotspot outlines, the timer meter). Clues are on a cream paper sheet so they stand out from the room.
- **Typography:** Orbitron for titles and the timer (sci-fi, readable digits) and Montserrat for body text. Both are stored locally in `app/fonts`, so the game never depends on Google Fonts.
- **Interaction choices:**
  - Click-to-connect wires instead of drag-and-drop: works the same with touch, mouse and keyboard, and needs no library.
  - Toggle switches for the door, so the third puzzle isn't another number code.
  - Every action gives a banner, so the player always knows why something did or didn't work: "Access denied" for a lock, "Incorrect" for a wrong answer or item.
  - When the fuse goes in, the dark blackout layer over the room flickers away, so restoring power is visible.
- **Accessibility:**
  - Hotspots are real `<button>`s with `aria-label`s that say "locked" or "searched".
  - The whole game can be played with the keyboard (Tab / Enter / Esc), with visible focus rings.
  - The timer has `role="timer"`, and the switches use `role="switch"`.
  - `prefers-reduced-motion` turns animations off.
  - The game behind the end screen is `inert`.
- **Responsive:**
  - Phone (about 375 px): the room keeps its 16:9 shape and scrolls sideways, with a "Swipe to look around" hint.
  - Tablet: everything stacks.
  - Desktop (1440 px): exactly one screen, no page scroll.

 _Which AI design suggestions I accepted, changed or rejected, and why 

## 6.3 Architecture
- **Separation of concerns:** `game/` has no visual code (types, data, rules, reducer, storage). `components/` only displays state and dispatches actions.
- **State management:** `useReducer` + Context. One `GameState` and one reducer that validates every action, with no extra library. The state is small and lives in one component tree.
- **Component communication:** components read with `useGame()` and change state only with `dispatch(action)`. Presentational components (`Hotspot`, `Keypad`, `WirePanel`, `SwitchPanel`) get props and callbacks and know nothing about the rules.
- **TypeScript:**
  - String unions for every ID, so a typo is a compile error.
  - A discriminated union for actions.
  - `Record<ItemId, Item>`, so every item must exist.
  - `parseState`, which turns an unknown save into a valid `GameState` or nothing.

✍️ _How AI influenced the architecture, and which parts I decided or changed myself._

See [ARCHITECTURE.md](ARCHITECTURE.md) for the full structure.

## 6.4 Technical skills
| Skill | Where | Why it was needed |
|---|---|---|
| State management | `game/reducer.ts`, `game/GameContext.tsx` | One place for every rule, so the UI can't bypass a lock |
| Timer management | `hooks/useInterval.ts`, `GameContext.tsx` | Counts real seconds with `Date.now`, so background tabs and refreshes can't slow or pause it |
| Custom hooks | `useGame`, `useInterval`, `useAssetLoader` | Reuse logic without repeating it in components |
| Dependency management | `requires` + `meetsAll` + `lockedReason` (`rules.ts`) | The puzzle chain is data, checked in one place |
| Validation & edge cases | `parseState` (`storage.ts`), reducer guards | Tampered saves, brute force, double clicks, actions after the game ends |
| Custom interactive components | `WirePanel`, `Keypad`, `SwitchPanel`, `<sakuga-button>` | Required (ER-10), and no library fits the theme |
| Conditional rendering | `Game.tsx` (loading → landing → playing → end), `HotspotDialog` | One screen per game status |
| Animations | Dialog shake, oxygen pulse, screen transitions, loading bar | Feedback and atmosphere, turned off by reduced motion |
| Error handling | `app/error.tsx`, try/catch in `storage.ts`, loader retry | The game never shows a blank error page |
| Performance | `memo` on `RoomProps`, `useCallback` in `GameContext` | The room re-renders every second for the timer; the props don't need to |
| TypeScript generics | `addUnique<T>`, `isListOf<T>`, `isOneOf<T>` | One helper for every ID type |

✍️ _Add one sentence per row on what I learned or found hard, if anything._

---

## 6.5 AI collaboration examples
AI tool for every example: **Claude (Claude Code, desktop app)**.

### Example 1: Planning and step-by-step guide
| | |
|---|---|
| **Problem / Objective** | Turn the assessment requirements into a plan I could follow with my current React level. |
| **AI Tool** | Claude (Claude Code) |
| **Prompt** | ✍️ _My real prompt, e.g. "help me plan the escape room project"._ |
| **AI Recommendation** | `useReducer` + Context, data-driven puzzles in `data.ts`, a pure reducer for all rules, shadcn for UI, Vitest tests, a 17-step build guide. |
| **Evaluation** | ✍️ _How I judged it (e.g. checked it against ER-01 to ER-10; could I explain every file?)._ |
| **Modification** | ✍️ _What I changed (e.g. the `Hint` type got `requires` and a required `doneWhen`; my file is `type.ts`, not `types.ts`)._ |
| **Verification** | ✍️ _What I ran and tried._ |
| **Learning** | ✍️ |

### Example 2: Adapting the guide to Base UI
| | |
|---|---|
| **Problem / Objective** | My shadcn install used Base UI instead of Radix, so the guide's code (`asChild`, `delayDuration`) didn't match. |
| **AI Tool** | Claude (Claude Code) |
| **Prompt** | ✍️ _My real prompt._ |
| **AI Recommendation** | Use Base UI's `render` prop instead of `asChild`, `delay` instead of `delayDuration`, and a controlled `open` state for the restart confirmation, because its Action button doesn't close the dialog by itself. |
| **Evaluation** | ✍️ |
| **Modification** | ✍️ |
| **Verification** | ✍️ _e.g. `npx tsc --noEmit`, tried the restart dialog in the browser._ |
| **Learning** | ✍️ |

### Example 3: Debugging the unstyled landing page
| | |
|---|---|
| **Problem / Objective** | When I ran the app, the landing page showed as plain unstyled HTML (white page, Times font). |
| **AI Tool** | Claude (Claude Code) |
| **Prompt** | "run this in browser and check if the landing page are working properly and if not fixed it cause when i try to run this is the bugs" (with two screenshots) |
| **AI Recommendation** | The cause wasn't my code. The `.next` folder held both a production build and the dev server's files, so running `next build` while `next dev` was running overwrote the dev server's CSS. The fix: separate output folders (`.next-dev` for dev, `.next` for build) in `next.config.ts`. |
| **Evaluation** | ✍️ _Did the explanation make sense? Had I run a build while the dev server was running?_ |
| **Modification** | ✍️ _Be honest; "accepted as-is" is fine._ |
| **Verification** | The AI ran a production build while my dev server was running, and the page stayed styled. ✍️ _What I checked myself._ |
| **Learning** | ✍️ _e.g. what `.next` contains; why two processes shouldn't write to the same folder._ |

### Example 4: Strict audit, then choosing what to fix
| | |
|---|---|
| **Problem / Objective** | Find where the project fails the assessment before the presentation. |
| **AI Tool** | Claude (Claude Code) |
| **Prompt** | A long audit prompt starting "You are a strict technical reviewer for an internship assessment. Audit this repository … against EVERY requirement below", with all requirement tables and "Do NOT change any code during the audit." |
| **AI Recommendation** | A scored report (62/90) with 10 fixes ranked by points per hour. It proved two real bugs in the browser: a save edited to contain an unknown clue crashed the whole game (with no error screen), and puzzle codes could be brute-forced with no penalty. |
| **Evaluation** | ✍️ _Which findings I checked myself, and which I disagreed with._ |
| **Modification** | I didn't accept the whole list: I approved only fixes 4–7 (save validation, error screen, wrong-answer penalty, missing clue requirements), had them made on a separate branch, and decided to do the remaining fixes and the docs myself. |
| **Verification** | The tests went from 22 to 29, and the crash, penalty and new locks were checked in the browser. ✍️ _What I checked myself._ |
| **Learning** | ✍️ _e.g. never trust data from localStorage; why rules belong in the reducer._ |

### Example 5: The AI's own fix created a new bug
| | |
|---|---|
| **Problem / Objective** | Make sure the fixes from Example 4 didn't break anything. |
| **AI Tool** | Claude (Claude Code) |
| **Prompt** | "now check again and audit" |
| **AI Recommendation** | The re-audit found a bug its own fix had introduced: with the new 10 s penalty, double-clicking the dial's or wires' submit button sent two wrong answers and cost 20 s. Its tests hadn't caught it. It also repeated that the keypad and the dial were the same kind of puzzle. |
| **Evaluation** | ✍️ _What this taught me about trusting AI-written code, even when its tests pass._ |
| **Modification** | I implemented the next fixes **by hand** from a step-by-step guide: replaced the dial with a `SwitchPanel` (a different mechanic) that blocks re-sending the same answer, and changed the timer to count real seconds. While doing it I found the guide's line numbers didn't match my file, and that `data.ts` still had the old answer `"407"`. |
| **Verification** | ✍️ _e.g. `npm test` (31 passing), double-clicked Engage in the browser and lost only 10 s, refreshed and waited to check the timer._ |
| **Learning** | ✍️ _e.g. a new rule (the penalty) changes the risk of an old behaviour (double-clicking)._ |

---

## 6.6 Problem-solving
- **Hardest requirement:** ✍️ _(e.g. the anti-bypass rules, or the save/load edge cases)._
- **How it was fixed:** all rules live in the reducer, every save goes through `parseState`, wrong answers cost time, and `app/error.tsx` catches anything the tests miss.
- **Alternatives considered:** ✍️ _(e.g. hiding buttons in the UI instead of checking in the reducer; why I didn't)._
- **AI for debugging:** Examples 3 and 5: the unstyled page, and the double-click penalty.
- **How I validated AI code:**
  - Unit tests (`npm test`, 31 tests)
  - Type check and lint (`npx tsc --noEmit`, `npm run lint`)
  - Production build (`npm run build`)
  - Playing the game in the browser
  - A second audit after the fixes
- **Edge cases covered:** tampered saves, expired saves, brute force, double clicks, actions after win/lose, refreshing mid-game, collecting things twice (see [TESTING.md](TESTING.md)).
- **How integration was tested:** ✍️ _(e.g. a full playthrough, the manual checklist in TESTING.md)._
- **Future improvements:** see [TESTING.md § 3](TESTING.md).
