// components/entry/ClueBoard.tsx
// ============================================================
// Landing page artwork: an evidence board with pinned clues
// joined by red string ("everything is connected").
// Pure decoration, built from HTML + inline SVG, so it scales
// with its container (cqw units) and needs no image files.
// ============================================================
import { cn } from "@/lib/utils";

/** Card positions in % of the board. Pins sit at the top centre of each card. */
const CARDS = {
  note: { left: 6, top: 9, width: 40, height: 38, rotate: -4 },
  wires: { left: 54, top: 6, width: 40, height: 40, rotate: 3 },
  fuse: { left: 8, top: 57, width: 38, height: 33, rotate: 2 },
  dial: { left: 56, top: 54, width: 36, height: 38, rotate: -3 },
} as const;

type CardName = keyof typeof CARDS;

const pin = (name: CardName) => {
  const c = CARDS[name];
  return { x: c.left + c.width / 2, y: c.top };
};

/** Sagging string from one pin to another (quadratic curve). */
function stringPath(from: CardName, to: CardName, sag: number) {
  const a = pin(from);
  const b = pin(to);
  return `M${a.x} ${a.y} Q${(a.x + b.x) / 2} ${Math.max(a.y, b.y) + sag} ${b.x} ${b.y}`;
}

const STRINGS = [
  stringPath("note", "wires", 14),
  stringPath("wires", "fuse", 12),
  stringPath("fuse", "dial", 14),
];

function Card({ name, className, children }: { name: CardName; className?: string; children: React.ReactNode }) {
  const c = CARDS[name];
  return (
    <div
      className={cn("absolute rounded-[1.6cqw] p-[2.2cqw] shadow-[0_1.5cqw_3cqw_-1cqw_rgb(0_0_0/0.55)]", className)}
      style={{ left: `${c.left}%`, top: `${c.top}%`, width: `${c.width}%`, height: `${c.height}%`, rotate: `${c.rotate}deg` }}
    >
      {children}
    </div>
  );
}

export function ClueBoard() {
  return (
    <figure className="mx-auto w-full max-w-xl">
      <div className="float @container relative aspect-[5/4] overflow-hidden rounded-[2rem] bg-plum shadow-2xl shadow-black/50 ring-1 ring-white/10">
        {/* Felt texture + warm light from a lamp above */}
        <div
          aria-hidden
          className="absolute inset-0 opacity-60"
          style={{ backgroundImage: "radial-gradient(rgb(0 0 0 / 0.25) 1px, transparent 1px)", backgroundSize: "6px 6px" }}
        />
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_18%_-5%,rgb(255_213_154/0.35),transparent_55%)]" />

        {/* 1. Memo */}
        <Card name="note" className="bg-paper text-night-900">
          <p className="text-[2.1cqw] font-semibold uppercase tracking-[0.2em] opacity-60">Memo · Station 9</p>
          <p className="mt-[1.5cqw] font-display text-[4.6cqw] font-semibold leading-tight">Desk code =</p>
          <p className="font-display text-[3.6cqw] leading-tight">the year we opened</p>
          <svg viewBox="0 0 100 12" aria-hidden className="mt-[1cqw] w-[75%]">
            <path d="M2 8 Q12 2 22 7 T42 7 T62 7 T82 7 T98 6" fill="none" className="stroke-coral" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </Card>

        {/* 2. Wiring panel (decorative, not the real solution) */}
        <Card name="wires" className="bg-night-800 text-paper ring-1 ring-night-700">
          <p className="text-[2.1cqw] font-semibold uppercase tracking-[0.2em] text-night-300">Panel B</p>
          <svg viewBox="0 0 100 62" aria-hidden className="mt-[1cqw] w-full">
            <path d="M14 12 C50 12 50 31 84 31" fill="none" className="stroke-wire-red" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M14 31 C50 31 50 50 84 50" fill="none" className="stroke-wire-blue" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M14 50 C50 50 50 12 84 12" fill="none" className="stroke-wire-yellow" strokeWidth="3.5" strokeLinecap="round" />
            {[12, 31, 50].map((y, i) => (
              <g key={y}>
                <circle cx="12" cy={y} r="5" className={["fill-wire-red", "fill-wire-blue", "fill-wire-yellow"][i]} />
                <rect x="82" y={y - 6} width="14" height="12" rx="3" className="fill-night-700" />
                <text x="89" y={y + 3.5} textAnchor="middle" fontSize="9" fontWeight="700" className="fill-paper">
                  {i + 1}
                </text>
              </g>
            ))}
          </svg>
        </Card>

        {/* 3. Spare fuse */}
        <Card name="fuse" className="bg-paper text-night-900">
          <svg viewBox="0 0 100 44" aria-hidden className="w-full">
            <rect x="6" y="14" width="10" height="16" rx="2" className="fill-night-700" />
            <rect x="84" y="14" width="10" height="16" rx="2" className="fill-night-700" />
            <rect x="12" y="10" width="76" height="24" rx="12" className="fill-metal stroke-night-700" strokeWidth="2" />
            <rect x="40" y="10" width="20" height="24" className="fill-lamp" />
            <path d="M50 2 v5 M62 4 l-3 5 M38 4 l3 5" className="stroke-lamp" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <p className="mt-[1.2cqw] text-center text-[2.6cqw] font-semibold uppercase tracking-[0.15em]">Spare fuse · 30A</p>
        </Card>

        {/* 4. Door dial: the code stays a mystery */}
        <Card name="dial" className="flex flex-col items-center justify-center bg-night-800 text-paper ring-1 ring-night-700">
          <svg viewBox="0 0 60 60" aria-hidden className="w-[52%]">
            <circle cx="30" cy="30" r="27" className="fill-night-900 stroke-night-700" strokeWidth="3" />
            {Array.from({ length: 12 }, (_, i) => (
              <line key={i} x1="30" y1="7" x2="30" y2="12" className="stroke-paper" strokeOpacity="0.6" strokeWidth="2" strokeLinecap="round" transform={`rotate(${i * 30} 30 30)`} />
            ))}
            <circle cx="30" cy="30" r="9" className="fill-lamp" />
          </svg>
          <p className="mt-[1.5cqw] font-mono text-[4.4cqw] font-bold tracking-[0.4em] text-lamp">???</p>
        </Card>

        {/* Red string between the clues, drawn on top */}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden className="pointer-events-none absolute inset-0 size-full">
          {STRINGS.map((d, i) => (
            <path
              key={d}
              d={d}
              pathLength={1}
              fill="none"
              className="string-draw stroke-coral"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
              style={{ animationDelay: `${0.7 + i * 0.35}s` }}
            />
          ))}
        </svg>

        {/* Pins */}
        {(Object.keys(CARDS) as CardName[]).map((name) => {
          const p = pin(name);
          return (
            <span
              key={name}
              aria-hidden
              className="absolute size-[3.2cqw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-coral shadow-[inset_-0.4cqw_-0.4cqw_0_rgb(0_0_0/0.25),0_0.5cqw_0.8cqw_rgb(0_0_0/0.4)]"
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
            />
          );
        })}
      </div>

      <figcaption className="mt-4 flex items-center justify-center gap-3 text-xs font-medium uppercase tracking-[0.25em] text-night-300">
        <span className="flex items-center gap-2 text-coral">
          <span aria-hidden className="blink size-2 rounded-full bg-coral" />
          Power offline
        </span>
        <span aria-hidden>·</span>
        <span>3 locks to crack</span>
      </figcaption>
    </figure>
  );
}
