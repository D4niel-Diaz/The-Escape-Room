# AI Utilization Log

> Required: **at least 3 meaningful examples** (worth 15 points).
> Use your **real** prompts. Show what you evaluated, changed or rejected, and how you verified it.

---

## Example 1 — Planning and step-by-step guide
| | |
|---|---|
| **Problem / Objective** | Turn the assessment requirements into a plan I could follow with my current React level. |
| **AI Tool** | Claude (Claude Code) |
| **Prompt** | _Paste your real prompts, e.g. "help me plan the escape room project", "help me build it step by step"._ |
| **AI Recommendation** | `useReducer` + Context, data-driven puzzles in `data.ts`, a pure reducer for all rules, shadcn for UI, Vitest tests, a 17-step build guide. |
| **Evaluation** | _How did you judge it? e.g. checked it against ER-01 to ER-10; asked whether I could explain every file._ |
| **Modification** | _What did YOU change? e.g. I changed the `Hint` type to add `requires` and made `doneWhen` required; my file is `type.ts`, not `types.ts`._ |
| **Verification** | _e.g. ran `npm test`, played the full game, tested the manual checklist and phone width._ |
| **Learning** | _e.g. why reducers must be pure; how `useRef` keeps the interval callback fresh._ |

## Example 2 — Finishing the implementation / adapting to Base UI
| | |
|---|---|
| **Problem / Objective** | My shadcn install used Base UI instead of Radix, so the guide's code (`asChild`, `delayDuration`) didn't match. |
| **AI Tool** | Claude (Claude Code) |
| **Prompt** | _Paste your prompt._ |
| **AI Recommendation** | Use Base UI's `render` prop instead of `asChild`, `delay` instead of `delayDuration`, and a controlled `open` state for the restart confirmation because the Action button doesn't close the dialog by itself. |
| **Evaluation** | _How did you check it?_ |
| **Modification** | _What did you change?_ |
| **Verification** | _e.g. `npx tsc --noEmit`, tried the restart dialog in the browser._ |
| **Learning** | |

## Example 3 — _(something you REJECTED or debugged)_
| | |
|---|---|
| **Problem / Objective** | |
| **AI Tool** | |
| **Prompt** | |
| **AI Recommendation** | |
| **Evaluation** | |
| **Modification** | |
| **Verification** | |
| **Learning** | |

---

### Ideas for more examples
- Asking AI for edge cases, then adding the ones it missed
- Asking for color palettes and rejecting one for poor contrast
- A bug you hit (Git remote error, hydration warning, timer running twice) and the real cause
- AI suggested drag-and-drop with a library; you chose click-to-connect, and why
