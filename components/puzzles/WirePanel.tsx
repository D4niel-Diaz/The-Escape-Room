// components/puzzles/WirePanel.tsx
"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const WIRES = [
  { color: "red", className: "bg-red-500" },
  { color: "blue", className: "bg-blue-500" },
  { color: "yellow", className: "bg-yellow-400" },
] as const;
const TERMINALS = [1, 2, 3];

type WireColor = (typeof WIRES)[number]["color"]; // "red" | "blue" | "yellow"

interface WirePanelProps {
  onSubmit: (answer: string) => void;
}

/** Custom component: click a wire, then a terminal, to connect them. */
export function WirePanel({ onSubmit }: WirePanelProps) {
  const [selectedWire, setSelectedWire] = useState<WireColor | null>(null);
  const [connections, setConnections] = useState<Partial<Record<WireColor, number>>>({});

  const connect = (terminal: number) => {
    if (!selectedWire) return;
    setConnections((prev) => {
      const next = { ...prev };
      // One wire per terminal: unplug whatever was there.
      for (const w of WIRES) if (next[w.color] === terminal) delete next[w.color];
      next[selectedWire] = terminal;
      return next;
    });
    setSelectedWire(null);
  };

  const wireOn = (terminal: number) => WIRES.find((w) => connections[w.color] === terminal);
  const allConnected = WIRES.every((w) => connections[w.color] !== undefined);

  // Builds "red-3,blue-1,yellow-2", the format in data.ts
  const submit = () => onSubmit(WIRES.map((w) => `${w.color}-${connections[w.color]}`).join(","));

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {selectedWire ? `Now pick a terminal for the ${selectedWire} wire.` : "Pick a wire first."}
      </p>
      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground uppercase">Wires</p>
          {WIRES.map((w) => (
            <button
              key={w.color}
              onClick={() => setSelectedWire(w.color)}
              aria-pressed={selectedWire === w.color}
              className={cn(
                "flex h-11 w-full cursor-pointer items-center gap-2 rounded-md border px-3 text-sm capitalize transition",
                selectedWire === w.color && "ring-2 ring-primary",
              )}
            >
              <span className={cn("size-4 rounded-full", w.className)} />
              {w.color}
              <span className="ml-auto text-muted-foreground">
                {connections[w.color] ? `→ ${connections[w.color]}` : ""}
              </span>
            </button>
          ))}
        </div>
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground uppercase">Terminals</p>
          {TERMINALS.map((t) => {
            const wire = wireOn(t);
            return (
              <button
                key={t}
                onClick={() => connect(t)}
                disabled={!selectedWire}
                aria-label={`Terminal ${t}${wire ? `, connected to ${wire.color}` : ""}`}
                className="flex h-11 w-full items-center justify-between rounded-md border px-3 font-mono transition enabled:cursor-pointer enabled:hover:bg-accent disabled:opacity-60"
              >
                #{t}
                <span className={cn("size-4 rounded-full border", wire?.className)} />
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" className="h-10" onClick={() => setConnections({})}>
          Reset
        </Button>
        <Button className="h-10 flex-1" disabled={!allConnected} onClick={submit}>
          Power on panel
        </Button>
      </div>
    </div>
  );
}
