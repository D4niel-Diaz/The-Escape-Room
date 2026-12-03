// components/puzzles/CodeDial.tsx
"use client";
import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CodeDialProps {
  digits: number;
  onSubmit: (answer: string) => void;
}

/** Custom component: rotating number wheels, like a combination lock. */
export function CodeDial({ digits, onSubmit }: CodeDialProps) {
  const [values, setValues] = useState<number[]>(() => Array(digits).fill(0));

  const rotate = (index: number, step: 1 | -1) => {
    // (9 + 1) % 10 = 0 and (0 - 1 + 10) % 10 = 9 → the wheel wraps around
    setValues((prev) => prev.map((v, i) => (i === index ? (v + step + 10) % 10 : v)));
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-center gap-3">
        {values.map((value, i) => (
          <div key={i} className="flex flex-col items-center gap-1">
            <Button size="icon" variant="ghost" aria-label={`Wheel ${i + 1} up`} onClick={() => rotate(i, 1)}>
              <ChevronUp />
            </Button>
            <div
              aria-label={`Wheel ${i + 1}: ${value}`}
              className="flex h-16 w-12 items-center justify-center rounded-tile bg-night-950 font-display text-3xl font-semibold text-lamp tabular-nums ring-1 ring-night-700"
            >
              {/* A new key re-mounts the span, so the pop animation replays */}
              <span key={value} className="animate-in duration-150 fade-in zoom-in-90">
                {value}
              </span>
            </div>
            <Button size="icon" variant="ghost" aria-label={`Wheel ${i + 1} down`} onClick={() => rotate(i, -1)}>
              <ChevronDown />
            </Button>
          </div>
        ))}
      </div>
      <Button className="h-10 w-full" onClick={() => onSubmit(values.join(""))}>
        Engage override
      </Button>
    </div>
  );
}
