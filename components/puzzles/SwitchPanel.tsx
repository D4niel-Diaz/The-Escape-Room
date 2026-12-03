// components/puzzles/SwitchPanel.tsx
"use client";
import { useState } from "react";
import { Power } from "lucide-react";
import { cn } from "@/lib/utils";

interface SwitchPanelProps {
  count: number;
  onSubmit: (answer: string) => void;
}

/** Custom component: a row of toggle switches (up = 1, down = 0), like a breaker panel. */
export function SwitchPanel({ count, onSubmit }: SwitchPanelProps) {
  const [up, setUp] = useState<boolean[]>(() => Array(count).fill(false));
  // The answer we last sent. Submitting the same one again is blocked, so a
  // double-click can't cost the wrong-answer penalty twice.
  const [lastSubmitted, setLastSubmitted] = useState<string | null>(null);
  const answer = up.map((on) => (on ? "1" : "0")).join("");

  const toggle = (i: number) => setUp((prev) => prev.map((v, j) => (j === i ? !v : v)));
  const submit = () => {
    setLastSubmitted(answer);
    onSubmit(answer);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-center gap-4">
        {up.map((on, i) => (
          <div key={i} className="flex flex-col items-center gap-2">
            <button
              type="button"
              role="switch"
              aria-checked={on}
              aria-label={`Switch ${i + 1}, ${on ? "up" : "down"}`}
              onClick={() => toggle(i)}
              className="focus-ring relative flex h-24 w-12 flex-col rounded-sm bg-station p-1.5 ring-1 ring-line"
            >
              <span
                aria-hidden
                className={cn(
                  "block h-1/2 w-full rounded-xs transition-transform duration-150",
                  on ? "translate-y-0 bg-orange" : "translate-y-full bg-muted",
                )}
              />
            </button>
            <span className="font-display text-xs font-bold text-muted">{i + 1}</span>
          </div>
        ))}
      </div>
      <button type="button" className="btn btn-primary h-10 w-full" disabled={answer === lastSubmitted} onClick={submit}>
        <Power aria-hidden /> Engage override
      </button>
    </div>
  );
}