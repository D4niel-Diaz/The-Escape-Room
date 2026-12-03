// components/sakuga/elements.ts
// ============================================================
// A small framework-free custom element (written for this game, not part of
// the Sakuga VFX set; <sakuga-progress> comes from public/sakuga/progress.js).
//
// <sakuga-button><button>Save</button></sakuga-button>
//   Wraps a real <button> (so keyboard and screen readers work
//   natively) and adds two states on top of it:
//     el.busy(true|false)   thin progress sweep along the bottom
//     el.done(label?, ms?)  green checkmark overlay, then back to normal
//   Styled through --sk-done-bg, --sk-done-fg, --sk-busy-fill, --sk-radius.
//
// Call defineSakugaElements() once in the browser (index.tsx does it).
// ============================================================

export interface SakugaButtonElement extends HTMLElement {
  busy(on: boolean): void;
  done(label?: string, ms?: number): void;
}

const CHECK_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="1" d="M5 12.5 10 17.5 19 7"/></svg>';

const REDUCED_MOTION = "@media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition: none !important; animation: none !important; } }";

export function defineSakugaElements() {
  if (typeof window === "undefined" || !("customElements" in window)) return;

  // ---------------------------------------------------------------- button
  if (!customElements.get("sakuga-button")) {
    class SakugaButton extends HTMLElement implements SakugaButtonElement {
      #label: HTMLElement;
      #timer: ReturnType<typeof setTimeout> | undefined;

      constructor() {
        super();
        const root = this.attachShadow({ mode: "open" });
        root.innerHTML = `
          <style>
            :host { position: relative; display: inline-flex; border-radius: var(--sk-radius, 5px); }
            ::slotted(button) { flex: 1; }
            .busy, .done { position: absolute; pointer-events: none; border-radius: inherit; }
            .busy {
              left: 6px; right: 6px; bottom: 4px; height: 3px; overflow: hidden;
              opacity: 0; transition: opacity 150ms ease;
            }
            .busy::after {
              content: ""; position: absolute; inset: 0; width: 40%;
              border-radius: 999px; background: var(--sk-busy-fill, #f57f17);
              animation: sweep 900ms cubic-bezier(0.77, 0, 0.175, 1) infinite;
            }
            :host([state="busy"]) .busy { opacity: 1; }
            .done {
              inset: 0; display: flex; align-items: center; justify-content: center; gap: 0.4em;
              background: var(--sk-done-bg, #3ddc84); color: var(--sk-done-fg, #0b1020);
              font-weight: 700; font-size: 0.875rem;
              opacity: 0; transform: scale(0.96);
              transition: opacity 120ms ease, transform 160ms cubic-bezier(0.23, 1, 0.32, 1);
            }
            :host([state="done"]) .done { opacity: 1; transform: none; transition-duration: 160ms, 220ms; }
            .done svg { width: 1.15em; height: 1.15em; flex-shrink: 0; }
            .done path { stroke-dasharray: 1; stroke-dashoffset: 1; }
            :host([state="done"]) .done path { animation: draw 320ms 60ms cubic-bezier(0.23, 1, 0.32, 1) forwards; }
            @keyframes sweep { from { transform: translateX(-100%); } to { transform: translateX(250%); } }
            @keyframes draw { to { stroke-dashoffset: 0; } }
            ${REDUCED_MOTION}
            @media (prefers-reduced-motion: reduce) { .done path { stroke-dashoffset: 0; } }
          </style>
          <slot></slot>
          <span class="busy" part="busy"></span>
          <span class="done" part="done">${CHECK_SVG}<span class="label"></span></span>`;
        this.#label = root.querySelector(".label")!;
      }

      get #button() {
        return this.querySelector("button");
      }

      busy(on: boolean) {
        clearTimeout(this.#timer);
        if (on) this.setAttribute("state", "busy");
        else this.removeAttribute("state");
        this.#button?.setAttribute("aria-busy", String(on));
      }

      done(label = "", ms = 1400) {
        clearTimeout(this.#timer);
        this.#button?.setAttribute("aria-busy", "false");
        this.#label.textContent = label;
        this.setAttribute("state", "done");
        this.#timer = setTimeout(() => this.removeAttribute("state"), ms);
      }

      disconnectedCallback() {
        clearTimeout(this.#timer);
      }
    }
    customElements.define("sakuga-button", SakugaButton);
  }
}
