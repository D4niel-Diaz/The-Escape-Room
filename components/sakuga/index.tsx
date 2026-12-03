// components/sakuga/index.tsx
// - Types for <sakuga-progress> (the Sakuga VFX element loaded from public/sakuga/progress.js).
// - React wrapper for <sakuga-button> (this game's own element, see elements.ts).
"use client";
import { useImperativeHandle, useRef } from "react";
import { defineSakugaElements, type SakugaButtonElement } from "./elements";

// Register as soon as this module loads in the browser, so the element
// is upgraded before React hydrates it (no empty first frame).
defineSakugaElements();

/** The public API of <sakuga-progress> (public/sakuga/progress.js). */
export interface SakugaProgressElement extends HTMLElement {
  /** Progress from 0 to 1. The bar eases toward it; `instant` jumps straight there. */
  set(n: number, instant?: boolean): void;
  /** Back to 0 (also clears the "done" state). */
  reset(): void;
  /** The current target, 0 to 1. */
  readonly value: number;
  /** true once the bar has reached the end and fired "sakuga:done". */
  readonly done: boolean;
}

type ElementProps<T extends HTMLElement> = React.DetailedHTMLProps<React.HTMLAttributes<T>, T>;

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      "sakuga-progress": ElementProps<SakugaProgressElement> & {
        /** Accessible name of the progress bar. */
        label?: string;
        /** 0 to 1. Prefer el.set(n) for live progress. */
        value?: number | string;
        /** Text shown at the end (the script default is "Complete" with a check mark). */
        "done-label"?: string;
      };
      "sakuga-button": ElementProps<HTMLElement>;
    }
  }
}

export interface SakugaButtonHandle {
  /** Thin progress sweep while something is happening. */
  busy: (on: boolean) => void;
  /** Green checkmark overlay, then back to normal. */
  done: (label?: string, ms?: number) => void;
}

type SakugaButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  ref?: React.Ref<SakugaButtonHandle>;
  /** Classes for the wrapper element (e.g. "w-full"). */
  hostClassName?: string;
};

/** A real <button> inside <sakuga-button>, with busy() and done() on the ref. */
export function SakugaButton({ ref, hostClassName, type = "button", children, ...rest }: SakugaButtonProps) {
  const host = useRef<SakugaButtonElement>(null);

  useImperativeHandle(ref, () => ({
    busy: (on) => host.current?.busy(on),
    done: (label, ms) => host.current?.done(label, ms),
  }));

  return (
    <sakuga-button ref={host as React.Ref<HTMLElement>} className={hostClassName}>
      <button type={type} {...rest}>
        {children}
      </button>
    </sakuga-button>
  );
}
