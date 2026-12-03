// components/puzzles/WirePanel.tsx
// ============================================================
// Custom component: an interactive wiring panel drawn in SVG on top
// of the panel artwork (puzzle-wire-frame.webp).
// Pick a wire (left), then a terminal (right), to connect them.
// The answer it submits keeps the same format: "red-3,blue-1,yellow-2".
// ============================================================
"use client";
import { useState } from "react";
import { Zap } from "lucide-react";
import { ArtImage } from "@/components/ArtImage";
import { ART } from "@/game/art";
import { cn } from "@/lib/utils";

const WIRES = [
  { color: "red", stroke: "stroke-wire-red", fill: "fill-wire-red", bg: "bg-wire-red" },
  { color: "blue", stroke: "stroke-wire-blue", fill: "fill-wire-blue", bg: "bg-wire-blue" },
  { color: "yellow", stroke: "stroke-wire-yellow", fill: "fill-wire-yellow", bg: "bg-wire-yellow" },
] as const;
const TERMINALS = [1, 2, 3];

type WireColor = (typeof WIRES)[number]["color"]; // "red" | "blue" | "yellow"

/**
 * Stage coordinates (SVG viewBox 160 × 90, the artwork's 16:9 shape).
 * Sockets sit on the left terminal strip of the picture, terminals on the right one.
 */
const SOCKET_X = 48; // 30%
const TERMINAL_X = 101; // 63%
const ROWS = [30.6, 45, 59.4]; // 34%, 50%, 66%
const pct = (v: number, of: number) => `${(v / of) * 100}%`;

interface WirePanelProps {
  onSubmit: (answer: string) => void;
}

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
  const answer = WIRES.map((w) => `${w.color}-${connections[w.color]}`).join(",");
  // The answer we last sent. Sending the same one again is blocked, so a
  // double-click can't cost the wrong-answer penalty twice (same as SwitchPanel).
  const [lastSubmitted, setLastSubmitted] = useState<string | null>(null);
  const submit = () => {
    setLastSubmitted(answer);
    onSubmit(answer);
  };

  /** A connected wire curves to its terminal; a loose one dangles. */
  const wirePath = (row: number, terminal?: number) => {
    const y0 = ROWS[row];
    if (!terminal) return `M${SOCKET_X} ${y0} c6 0 9 3 10 9`;
    const y1 = ROWS[terminal - 1];
    const mid = (SOCKET_X + TERMINAL_X) / 2;
    return `M${SOCKET_X} ${y0} C${mid} ${y0} ${mid} ${y1} ${TERMINAL_X - 4.5} ${y1}`;
  };

  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      {/* ---------- Stage: artwork + SVG wires + real buttons on top ---------- */}
      <div className="relative aspect-video overflow-hidden rounded-sm ring-1 ring-line">
        <ArtImage art={ART.wireFrame} sizes="(min-width: 768px) 440px, 100vw" />

        <svg viewBox="0 0 160 90" aria-hidden className="absolute inset-0 size-full" strokeLinecap="round" fill="none">
          {/* Terminals (right strip) */}
          {TERMINALS.map((t, i) => (
            <g key={t}>
              <rect x={TERMINAL_X - 4.5} y={ROWS[i] - 3.5} width="9" height="7" rx="1.2" className="fill-station stroke-line" strokeWidth="0.8" />
              <text x={TERMINAL_X} y={ROWS[i] + 1.5} textAnchor="middle" fontSize="4" fontWeight="700" className="fill-ink font-display">
                {t}
              </text>
            </g>
          ))}
          {/* Wires: a dark underlay for depth, then the colour */}
          {WIRES.map((w, i) => {
            const d = wirePath(i, connections[w.color]);
            const active = selectedWire === w.color;
            return (
              <g key={w.color}>
                <path d={d} className="stroke-navy" strokeOpacity="0.6" strokeWidth="3.6" />
                <path
                  d={d}
                  className={cn(w.stroke, "transition-[stroke-width] duration-150")}
                  strokeWidth={active ? 2.8 : 2.2}
                  style={active ? { filter: "drop-shadow(0 0 1.5px currentColor)" } : undefined}
                />
                {!connections[w.color] && <circle cx={SOCKET_X + 10} cy={ROWS[i] + 9} r="1.3" className={w.fill} />}
              </g>
            );
          })}
          {/* Sockets (left strip) */}
          {WIRES.map((w, i) => (
            <g key={w.color}>
              <circle cx={SOCKET_X} cy={ROWS[i]} r="3.6" className={cn("fill-navy", w.stroke)} strokeWidth="1.4" />
              <circle cx={SOCKET_X} cy={ROWS[i]} r="1.4" className={w.fill} />
            </g>
          ))}
        </svg>

        {/* Real buttons over the sockets and terminals (keyboard + screen readers) */}
        {WIRES.map((w, i) => (
          <button
            key={w.color}
            type="button"
            onClick={() => setSelectedWire(selectedWire === w.color ? null : w.color)}
            aria-pressed={selectedWire === w.color}
            aria-label={`${w.color} wire, ${connections[w.color] ? `connected to terminal ${connections[w.color]}` : "not connected"}`}
            className={cn(
              "focus-ring absolute size-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full transition-shadow",
              selectedWire === w.color && "shadow-glow",
            )}
            style={{ left: pct(SOCKET_X, 160), top: pct(ROWS[i], 90) }}
          />
        ))}
        {TERMINALS.map((t, i) => {
          const wire = wireOn(t);
          return (
            <button
              key={t}
              type="button"
              onClick={() => connect(t)}
              disabled={!selectedWire}
              aria-label={`Terminal ${t}${wire ? `, connected to ${wire.color}` : ""}`}
              className={cn(
                "focus-ring absolute size-11 -translate-x-1/2 -translate-y-1/2 rounded-sm transition-shadow enabled:cursor-pointer",
                selectedWire && "hover:shadow-glow",
              )}
              style={{ left: pct(TERMINAL_X, 160), top: pct(ROWS[i], 90) }}
            />
          );
        })}
      </div>

      {/* ---------- Instructions, status, actions ---------- */}
      <div className="flex flex-col gap-3">
        <div className="panel flex flex-1 flex-col gap-4 p-4">
          <p className="font-semibold leading-snug">Connect the wires in the correct order.</p>
          <ul className="flex flex-col gap-3" aria-label="Connections">
            {WIRES.map((w) => {
              const t = connections[w.color];
              return (
                <li key={w.color} className="flex items-center gap-3 text-sm">
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-full font-display text-xs font-bold",
                      t ? "bg-orange text-navy" : "ring-2 ring-muted",
                    )}
                  >
                    {t ?? ""}
                  </span>
                  <span aria-hidden className={cn("h-1.5 flex-1 rounded-full", w.bg)} />
                  <span className="w-24 text-right capitalize text-muted">{t ? `${w.color} → ${t}` : `${w.color} loose`}</span>
                </li>
              );
            })}
          </ul>
          <p aria-live="polite" className="text-sm text-muted">
            {selectedWire ? `Now pick a terminal for the ${selectedWire} wire.` : "Pick a wire, then a terminal."}
          </p>
        </div>

        <div className="flex gap-2">
          <button type="button" className="btn btn-secondary" onClick={() => setConnections({})}>
            Reset
          </button>
          <button type="button" className="btn btn-primary btn-xl min-h-12 flex-1 px-4 text-base" disabled={!allConnected || answer === lastSubmitted} onClick={submit}>
            <Zap aria-hidden /> Power on
          </button>
        </div>
      </div>
    </div>
  );
}
