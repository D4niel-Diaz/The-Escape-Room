# 6. AI Utilization

AI was used during development to help plan the work, troubleshoot errors, and review the project. I treated its suggestions as guidance, not final answers. I checked them against the requirements and tested the changes before deciding whether to use them.



## 6.1 Requirements Analysis

I divided the brief into functional requirements (ER-01 to ER-10) and technical requirements (T-01 to T-10). I also identified features that depended on one another:

- **ER-04 – Unlocking:** depends on the clues in ER-01 and the usable items in ER-03.
- **ER-02 – Connected puzzles:** puzzles must be completed in sequence before the next one unlocks.
- **ER-05, ER-06, and ER-09 – Timer, hints, and save/load:** share the game state, so its structure had to be planned first.

Development followed this order: TypeScript types (`game/type.ts`), game content (`game/data.ts`), rules and state management, timer and storage, game screens and puzzle components, tests, documentation, and visual design.

I worked on the game logic before the visuals so the main features could be tested independently. AI helped organize the requirements and suggest a development order, which I adjusted to fit the actual project.

## 6.2 UI and UX Decisions

The interface uses a dark navy background to create a power-outage atmosphere. Red represents emergency lighting, orange highlights interactive elements, and cream backgrounds make clues easier to read. Orbitron is used for headings and the timer, while Montserrat is used for body text. Both fonts are stored locally in `app/fonts`.

Key interaction and accessibility decisions include:

- Click-to-connect wires instead of drag-and-drop, making the puzzle easier to use with a mouse, touch, or keyboard.
- Toggle switches for the door puzzle to provide a different challenge from number-code puzzles.
- Feedback messages such as "Access denied" and "Incorrect" to explain the result of an action.
- A fading and flickering effect when the fuse restores the room's power.
- Keyboard support using Tab, Enter, and Esc, visible focus indicators, and accessible labels for hotspots.
- `role="timer"` and `role="switch"` for the relevant controls, reduced-motion support, and `inert` on the game behind the ending screen.

The layout also adapts to screen size. On phones, the room keeps its 16:9 shape and can be scrolled horizontally, with a "Swipe to look around" hint. Tablet sections stack vertically, while the desktop layout is designed to fit a 1440 px screen without page scrolling.

### AI design suggestions: accepted, changed, rejected

| Suggestion | Source | My decision |
|---|---|---|
| Replace the 3-digit door dial with a different mechanic, because the keypad and the dial were both "enter a number code" | Claude (audit) | **Accepted and built myself:** a 4-switch override panel (`SwitchPanel.tsx`) |
| Separate titles for a locked object ("Access denied") and a wrong answer or item ("Incorrect", "Nothing happens") | Claude (audit) | **Accepted:** the new `"wrong"` feedback type |
| Make power returning visible, since the message said "the lights flicker on" but nothing changed | Claude (audit) | **Accepted:** a dark blackout layer that flickers away when the fuse goes in |
| Artwork for the room, characters, items and end screens | ChatGPT (image generation) | **Changed:** I used the images as background art only. The AI-generated UI board had garbled text ("power... Hele") and the character's badge changed between screens ("S9" vs "ES9"), so every piece of text, button and clickable object is built in code on top of the art. |

## 6.3 Application Architecture

The project separates game logic from the interface:

- The `game/` folder contains types, data, rules, the reducer, and storage logic. The `components/` folder handles the UI.
- React `useReducer` and Context manage one shared `GameState`.
- Components use `useGame()` to read the state and `dispatch(action)` to update it.
- Components such as `Hotspot`, `Keypad`, `WirePanel`, and `SwitchPanel` receive props and callbacks instead of handling game rules.
- TypeScript union types and `Record<ItemId, Item>` help prevent invalid IDs and missing item definitions.
- `parseState` validates saved data before loading it into the game.

AI suggested the reducer, Context, and data-driven puzzle structure. I adapted these ideas to the project's requirements and file organization. See [ARCHITECTURE.md](ARCHITECTURE.md) for more details.

## 6.4 Technical Skills Used

| Skill | Where it was used | Purpose |
|---|---|---|
| State management | `game/reducer.ts`, `GameContext.tsx` | Keeps game rules and state updates in one place. |
| Timer management | `useInterval.ts`, `GameContext.tsx` | Uses `Date.now()` to track elapsed time, including when the tab is in the background. |
| Custom hooks | `useGame`, `useInterval`, `useAssetLoader` | Reuses logic across components. |
| Puzzle dependencies | `requires`, `meetsAll`, `lockedReason` in `rules.ts` | Checks whether puzzle requirements are met. |
| Validation | `parseState`, reducer guards | Handles invalid saves and actions such as repeated submissions. |
| Interactive components | `WirePanel`, `Keypad`, `SwitchPanel`, `<sakuga-button>` | Provides controls for the game's puzzles. |
| Rendering and animation | `Game.tsx`, `HotspotDialog` | Displays the correct game screen and provides visual feedback. |
| Error handling | `app/error.tsx`, `storage.ts`, asset loader | Handles errors and provides recovery options. |
| Performance and TypeScript | `memo`, `useCallback`, `addUnique<T>`, `isListOf<T>`, `isOneOf<T>` | Reduces unnecessary updates and supports reusable type-safe helpers. |

## 6.5 Examples of AI Collaboration

I used Claude through Claude Code for planning, adapting components, debugging, and reviewing the project, and ChatGPT for image generation.

### Example 1: Planning the project

| Field | Details |
|---|---|
| **Problem / Objective** | I needed to turn the assessment requirements into a development plan. |
| **AI Tool** | Claude (Claude Code) |
| **Prompt** | "help me plan the escape room project" <br>"is it possible to build that using react? i have a smal knowledge about react typescript and i am using a shadcn and a reactbits" <br>"now create a full structure for me to build that project and also make sure you all include all the need for me to follow and i can pass this interview" <br>"instead of creating a full system help me to build it stepo byu step so that i remembers all the features and files of it, create a step by step from start to finish" |
| **AI Recommendation** | Use `useReducer` with Context, store puzzle data in `data.ts`, keep rules in a pure reducer, use shadcn for the UI, add Vitest tests, and follow a 17-step guide. |
| **Evaluation** | I checked that the plan fit my level. I asked whether it was possible in React with my small React and TypeScript knowledge, then asked for a step-by-step guide instead of a finished system so I would remember every file. While following it, I asked the AI to explain the parts I didn't understand: the App Router, discriminated unions, what `Record<ItemId, Item>` guarantees, why `HOTSPOTS` is an array but `ITEMS` is an object, and why the player can't skip from the poster straight to the door. |
| **Modification** | I used the structure as a starting point and adjusted it to match the project, including using `game/type.ts` for the types. |
| **Verification** | I built each step myself and ran the game with `npm run dev` after each one. When the logic was in place, the first reducer tests (22) passed, and I played the full path from the poster to the door. |
| **Learning** | Organizing the game data and rules first made the later development easier to manage. |

### Example 2: Adapting the guide to Base UI

| Field | Details |
|---|---|
| **Problem / Objective** | The installed shadcn components used Base UI, so examples using `asChild` and `delayDuration` did not match. |
| **AI Tool** | Claude (Claude Code) |
| **Prompt** | "I'm continuing work on this project and I've reached PAGE 34 of [the plan / blueprint / document name]. Pages 1–33 are already done. … Finish everything from page 34 to the end. … Follow the existing code style, folder structure and naming. … DO NOT run `git commit` or `git push`. I'll do those myself." (with `ESCAPE_ROOM_GUIDE.md` attached) |
| **AI Recommendation** | Use Base UI's `render` prop, use `delay` instead of `delayDuration`, and control the restart dialog with an `open` state. |
| **Evaluation** | The guide's code gave TypeScript errors in my project. I opened the shadcn files in `components/ui` and saw they import from `@base-ui/react`, not Radix, so the AI's explanation matched what was actually installed. |
| **Modification** | I used these changes to adapt the examples to the library installed in the project. |
| **Verification** | `npx tsc --noEmit` passed with no errors, and in the browser the tooltips appeared and the Restart confirmation dialog opened, cancelled and confirmed correctly. |
| **Learning** | Component APIs can differ between libraries, so code examples must be checked against the installed version. |

### Example 3: Fixing the unstyled landing page

| Field | Details |
|---|---|
| **Problem / Objective** | The landing page appeared as plain HTML with a white background and Times New Roman text. |
| **AI Tool** | Claude (Claude Code) |
| **Prompt** | "Run this in browser and check if the landing page are working properly and if not fixed it cause when i try to run this is the bugs" (with two screenshots). |
| **AI Recommendation** | The development server and production build were using the same `.next` folder. The suggested fix was to use `.next-dev` for development and `.next` for production in `next.config.ts`. |
| **Evaluation** | The cause matched what I had done: I ran `npm run build` while `npm run dev` was still running, and the page lost its styles right after. The AI also showed that both commands write to the same `.next` folder. |
| **Modification** | Accepted as suggested. Separately, I now stop the dev server before running a production build. |
| **Verification** | The page remained styled when a production build was run while the development server was active. |
| **Learning** | Shared build-output folders can cause conflicts between processes. |

### Example 4: Auditing the project

| Field | Details |
|---|---|
| **Problem / Objective** | I wanted to identify issues before the assessment presentation. |
| **AI Tool** | Claude (Claude Code) |
| **Prompt** | "You are a strict technical reviewer for an internship assessment. Audit this repository … against EVERY requirement below", with all the requirement tables and the rule not to change any code during the audit. |
| **AI Recommendation** | The audit scored the project 62/90 and suggested ten fixes. Browser checks identified a crash caused by a save containing an unknown clue, and the ability to guess puzzle codes repeatedly without a penalty. |
| **Evaluation** | I didn't accept the score blindly. I asked for proof in the browser, and the crash and the free guessing were real. I picked fixes 4–7 because they were bugs in the game rules that a player could exploit. The other fixes were documentation and deployment, which I wanted to write and do myself. |
| **Modification** | I approved only fixes 4–7: save validation, an error screen, a wrong-answer penalty, and missing clue requirements. These were handled on a separate branch. I chose to handle the remaining fixes and documentation myself. |
| **Verification** | Tests increased from 22 to 29, and I checked the crash, penalty, and puzzle locks in the browser. |
| **Learning** | Test unusual player actions, not only normal gameplay. |

### Example 5: Finding bugs introduced by a fix

| Field | Details |
|---|---|
| **Problem / Objective** | Make sure the fixes from Example 4 did not break anything. |
| **AI Tool** | Claude (Claude Code) |
| **Prompt** | "Now check again and audit." |
| **AI Recommendation** | The 10-second penalty could be applied twice if the player double-clicked the dial or wire submit button, resulting in a 20-second penalty. |
| **Evaluation** | It showed me that a fix is not finished just because the AI says so. I asked for a second audit instead of trusting the first one. When the double-click bug appeared, I decided to rebuild the door puzzle as switches, which also gave the game a different puzzle type, instead of only patching the dial. |
| **Modification** | I made the next changes manually using a step-by-step guide: I replaced the dial with a `SwitchPanel` that blocks re-sending the same answer, and changed the timer to track real elapsed time. I also found outdated line references in the guide and an old answer ("407") in `data.ts`. A third audit showed the wire panel still cost 20 s on a double-click, so the same guard was then added to `WirePanel`. |
| **Verification** | `npm test`: 31 passing. The third audit tested a realistic double-click (60 ms apart): the switch panel cost 10 s; the wire panel cost 20 s before its guard and 10 s after. The timer was checked by refreshing mid-game: 10 s away took 9 s off the clock. |
| **Learning** | AI-generated fixes can introduce new problems, and a fix applied in one place must be checked everywhere the same pattern exists. |

## 6.6 Problem-Solving and Verification

A major challenge was preventing players from bypassing game rules or causing errors through unexpected actions. The project addresses this through reducer checks, `parseState` validation, wrong-answer time penalties, puzzle requirement checks, and the error screen in `app/error.tsx`.

I chose to validate actions in the reducer instead of relying only on hiding or disabling interface buttons. This keeps the rules enforced in the game logic, not just in the UI.

I tested the project using:

- `npm test` – 31 unit tests.
- `npx tsc --noEmit` – TypeScript checking.
- `npm run lint` – code linting.
- `npm run build` – production build.
- Manual browser testing and repeated project audits.

Testing covered modified and expired saves, repeated code attempts, double-clicks, actions after winning or losing, refreshing during gameplay, and collecting an item more than once. See [TESTING.md](TESTING.md) for details, including future improvements.

AI helped me find issues and consider possible fixes, but I still checked the code and tested the game myself before treating a change as complete.
