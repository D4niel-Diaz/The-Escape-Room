// components/puzzles/Keypad.tsx
"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface KeypadProps {
  length: number;
  onSubmit: (answer: string) => void;
}

/** Custom component: a numeric keypad lock. It doesn't know the answer. */
export function Keypad({ length, onSubmit }: KeypadProps) {
  const [code, setCode] = useState("");

  const press = (digit: string) => {
    if (code.length < length) setCode(code + digit);
  };

  const submit = () => {
    onSubmit(code);
    setCode("");
  };

  return (
    <div className="mx-auto w-full max-w-60 space-y-3">
      <div
        aria-live="polite"
        aria-label={`Entered ${code.length} of ${length} digits`}
        className="rounded-sm bg-station py-3 text-center font-display text-3xl font-semibold tracking-[0.5em] text-orange tabular-nums ring-1 ring-line"
      >
        {code.padEnd(length, "•")}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
          <Button key={d} variant="secondary" className="h-12 font-display text-lg" onClick={() => press(d)}>
            {d}
          </Button>
        ))}
        <Button variant="outline" className="h-12" onClick={() => setCode("")}>
          C
        </Button>
        <Button variant="secondary" className="h-12 font-display text-lg" onClick={() => press("0")}>
          0
        </Button>
        <Button className="h-12" disabled={code.length !== length} onClick={submit}>
          OK
        </Button>
      </div>
    </div>
  );
}
