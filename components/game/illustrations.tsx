// components/game/illustrations.tsx
// ============================================================
// Flat SVG art for the room, drawn in the clue-board style:
// thick rounded shapes, token colours only, cream paper and
// navy panels with coral pins. Pure decoration (aria-hidden):
// the buttons that wrap them carry the accessible names.
// ============================================================
import { useId } from "react";
import type { HotspotId, ItemId } from "@/game/type";
import { cn } from "@/lib/utils";

type ArtProps = { className?: string };

/** Shared SVG root: scales to its box, sits on the bottom edge (the floor). */
function Art({ viewBox, className, children }: ArtProps & { viewBox: string; children: React.ReactNode }) {
  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio="xMidYMax meet"
      aria-hidden
      focusable="false"
      className={cn("block size-full overflow-visible", className)}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

/** Coral push pin, like the ones on the landing page's clue board. */
function Pin({ x, y, r = 3.6 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y + 0.8} r={r} className="fill-night-950" opacity="0.35" />
      <circle cx={x} cy={y} r={r} className="fill-coral" />
      <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.38} className="fill-paper" opacity="0.45" />
    </g>
  );
}

/** Status light: coral while unpowered/unsolved, leaf when done. */
function Led({ x, y, on, r = 2.4 }: { x: number; y: number; on: boolean; r?: number }) {
  return <circle cx={x} cy={y} r={r} className={on ? "fill-leaf" : "fill-coral"} />;
}

// ---------------------------------------------------------------- Wall

export function PosterArt({ className }: ArtProps) {
  return (
    <Art viewBox="0 0 60 100" className={className}>
      <g transform="rotate(-3 30 52)">
        {/* The sticky note hiding behind the peeling corner */}
        <rect x="38" y="74" width="16" height="16" rx="1.5" className="fill-lamp-soft" />
        <path d="M11 8H49a5 5 0 0 1 5 5V76L38 92H11a5 5 0 0 1-5-5V13a5 5 0 0 1 5-5Z" className="fill-paper" />
        <rect x="11" y="14" width="38" height="12" rx="3" className="fill-coral" />
        <text x="30" y="22.6" textAnchor="middle" fontSize="7" fontWeight="700" letterSpacing="1.2" className="fill-paper font-display">
          SAFETY
        </text>
        <path d="M30 34 44 58H16Z" className="fill-lamp stroke-night-900" strokeWidth="3" />
        <path d="M30 42v7" className="stroke-night-900" strokeWidth="3.5" />
        <circle cx="30" cy="53.5" r="1.9" className="fill-night-900" />
        <path d="M14 66H46M14 72H40M14 78H32" className="stroke-night-900" strokeOpacity="0.25" strokeWidth="3" />
        {/* Peeling corner */}
        <path d="M54 76 38 92 41 79Z" className="fill-paper" />
        <path d="M54 76 38 92 41 79Z" className="fill-night-900" opacity="0.14" />
        <Pin x={30} y={9} />
      </g>
    </Art>
  );
}

export function PlaqueArt({ className }: ArtProps) {
  return (
    <Art viewBox="0 0 100 58" className={className}>
      <rect x="4" y="6" width="92" height="46" rx="8" className="fill-lamp stroke-lamp-edge" strokeWidth="3" />
      <rect x="16" y="14" width="68" height="30" rx="4" fill="none" className="stroke-lamp-edge" strokeOpacity="0.6" strokeWidth="2" />
      {[
        [10, 12],
        [90, 12],
        [10, 46],
        [90, 46],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2.6" className="fill-lamp-edge" />
      ))}
      <text x="50" y="30" textAnchor="middle" fontSize="10" fontWeight="700" letterSpacing="1" className="fill-night-900 font-display">
        STATION 9
      </text>
      <path d="M34 37H66" className="stroke-night-900" strokeOpacity="0.35" strokeWidth="3" />
      <path d="M12 9.5H42" className="stroke-lamp-soft" strokeOpacity="0.8" strokeWidth="2" />
    </Art>
  );
}

/** The suspiciously clean patch. After the UV light: glowing scribbles. */
export function CleanWallArt({ revealed, className }: ArtProps & { revealed: boolean }) {
  return (
    <Art viewBox="0 0 85 100" className={className}>
      <rect x="4" y="4" width="77" height="92" rx="10" className="fill-night-800" />
      <rect x="4" y="4" width="77" height="92" rx="10" fill="none" className="stroke-night-300" strokeOpacity="0.35" strokeWidth="2.5" strokeDasharray="6 7" />
      <path
        d="M16 30q14-8 28 0t26 0M14 52q16-8 32 0t26 0M18 74q12-7 24 0t24 0"
        fill="none"
        className="stroke-paper"
        strokeOpacity="0.1"
        strokeWidth="7"
      />
      {revealed && (
        <path
          d="M18 28l6-6 4 8 5-8 3 6M46 26h14M18 50c4-6 8 6 12 0s6-4 8 0M46 50h12M18 72l5-5 4 6 4-6 4 5M46 72h16"
          fill="none"
          className="stroke-lamp-soft"
          strokeWidth="3.5"
        />
      )}
    </Art>
  );
}

export function TerminalArt({ on, className }: ArtProps & { on: boolean }) {
  return (
    <Art viewBox="0 0 100 86" className={className}>
      <path d="M42 64H58L62 76H38Z" className="fill-night-700" />
      <rect x="28" y="75" width="44" height="8" rx="4" className="fill-night-700" />
      <rect x="8" y="4" width="84" height="62" rx="10" className="fill-night-700" />
      <rect x="16" y="11" width="68" height="44" rx="6" className="fill-night-950" />
      {on ? (
        <>
          <path d="M24 22H60M24 31H50M24 40H44" className="stroke-lamp" strokeWidth="3.5" />
          <rect x="49" y="36" width="6" height="8" rx="1.5" className="blink fill-lamp" />
        </>
      ) : (
        <path d="M28 46 46 20M40 48 52 31" className="stroke-paper" strokeOpacity="0.12" strokeWidth="5" />
      )}
      <Led x={82} y={60.5} on={on} r={2.2} />
    </Art>
  );
}

export function FuseBoxArt({ on, className }: ArtProps & { on: boolean }) {
  return (
    <Art viewBox="0 0 80 100" className={className}>
      <rect x="34" y="0" width="12" height="14" className="fill-night-700" />
      <rect x="6" y="12" width="68" height="84" rx="8" className="fill-night-800 stroke-night-700" strokeWidth="4" />
      <path d="M43 20 33 36H41L37 48 49 31H41Z" className="fill-lamp stroke-lamp" strokeWidth="1.5" />
      <rect x="16" y="56" width="48" height="22" rx="6" className="fill-night-950" />
      {on ? (
        <>
          <rect x="20" y="60" width="40" height="14" rx="7" className="fill-metal" />
          <rect x="35" y="60" width="10" height="14" className="fill-lamp" />
        </>
      ) : (
        <path d="M27 69l6-5 5 7 5-6 5 6 5-4" fill="none" className="stroke-coral" strokeWidth="2.5" />
      )}
      <Led x={40} y={87} on={on} r={3.4} />
    </Art>
  );
}

// ---------------------------------------------------------------- Floor

export function DeskArt({ solved, className }: ArtProps & { solved: boolean }) {
  return (
    <Art viewBox="0 0 140 100" className={className}>
      <rect x="10" y="14" width="9" height="84" rx="3" className="fill-night-700" />
      <rect x="18" y="20" width="58" height="5" rx="2.5" className="fill-night-800" />
      <rect x="74" y="14" width="58" height="84" rx="6" className="fill-night-700" />
      <rect x="2" y="4" width="136" height="12" rx="5" className="fill-plum" />
      <path d="M8 8H60" className="stroke-lamp-soft" strokeOpacity="0.25" strokeWidth="2" />
      {/* Top drawer with the keypad lock */}
      <rect x="80" y="21" width="46" height="21" rx="4" className="fill-night-800" />
      <rect x="85" y="25" width="15" height="13" rx="2.5" className="fill-night-950" />
      {[0, 1, 2].map((c) =>
        [0, 1].map((r) => <circle key={`${c}${r}`} cx={89 + c * 3.5} cy={29.5 + r * 4} r="1.15" className="fill-lamp" />),
      )}
      <Led x={106} y={31.5} on={solved} r={2} />
      <path d="M111 31.5H120" className="stroke-paper" strokeWidth="3.5" />
      {/* Lower drawers */}
      {[47, 72].map((y) => (
        <g key={y}>
          <rect x="80" y={y} width="46" height="21" rx="4" className="fill-night-800" />
          <path d={`M96 ${y + 10.5}H110`} className="stroke-paper" strokeWidth="3.5" />
        </g>
      ))}
    </Art>
  );
}

export function CabinetArt({ solved, className }: ArtProps & { solved: boolean }) {
  return (
    <Art viewBox="0 0 58 100" className={className}>
      <rect x="3" y="4" width="52" height="94" rx="6" className="fill-night-700" />
      <rect x="8" y="9" width="42" height="84" rx="4" className="fill-night-800" />
      <path d="M29 15 39 32H19Z" className="fill-lamp stroke-lamp" strokeWidth="2" />
      <path d="M30.5 19.5 26.5 26H31L28 30" fill="none" className="stroke-night-950" strokeWidth="2" />
      <path d="M16 41H42M16 47H42M16 53H42" className="stroke-night-950" strokeOpacity="0.6" strokeWidth="2.5" />
      <rect x="42" y="62" width="4" height="12" rx="2" className="fill-paper" />
      <rect x="11" y="61" width="21" height="5" rx="2.5" className="fill-night-950" />
      {solved ? (
        // Plugged in neatly
        <>
          <path d="M15 64V76" className="stroke-wire-red" strokeWidth="3" />
          <path d="M21.5 64V76" className="stroke-wire-blue" strokeWidth="3" />
          <path d="M28 64V76" className="stroke-wire-yellow" strokeWidth="3" />
          {[15, 21.5, 28].map((x) => (
            <rect key={x} x={x - 2.5} y="75" width="5" height="5" rx="1.5" className="fill-night-950" />
          ))}
        </>
      ) : (
        // Loose and dangling
        <>
          <path d="M15 64C6 72 22 76 12 86" fill="none" className="stroke-wire-red" strokeWidth="3" />
          <path d="M21.5 64C30 74 10 78 20 90" fill="none" className="stroke-wire-blue" strokeWidth="3" />
          <path d="M28 64C19 70 36 80 27 88" fill="none" className="stroke-wire-yellow" strokeWidth="3" />
          <circle cx="12" cy="86" r="2.2" className="fill-wire-red" />
          <circle cx="20" cy="90" r="2.2" className="fill-wire-blue" />
          <circle cx="27" cy="88" r="2.2" className="fill-wire-yellow" />
        </>
      )}
    </Art>
  );
}

/** The blast door. `open` slides the leaf into the wall (end screen). */
export function DoorArt({ on, open = false, className }: ArtProps & { on: boolean; open?: boolean }) {
  const clip = useId();
  return (
    <Art viewBox="0 0 48 126" className={className}>
      <rect x="12" y="2" width="24" height="9" rx="2.5" className={on ? "fill-lamp" : "fill-night-700"} />
      <text x="24" y="8.8" textAnchor="middle" fontSize="6" fontWeight="700" letterSpacing="0.6" className="fill-night-950 font-display">
        EXIT
      </text>
      <rect x="2" y="14" width="44" height="112" rx="5" className="fill-night-700" />
      <rect x="6" y="18" width="36" height="108" rx="2" className="fill-lamp-soft" />
      <clipPath id={clip}>
        <rect x="6" y="18" width="36" height="108" rx="2" />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <g transform={open ? "translate(28 0)" : undefined}>
          <rect x="6" y="18" width="36" height="108" className="fill-night-800" />
          <rect x="6" y="108" width="36" height="18" className="fill-lamp" />
          <path d="M2 126 20 108M14 126 32 108M26 126 44 108M38 126 50 114" className="stroke-night-950" strokeWidth="4" strokeLinecap="butt" />
          <rect x="15" y="28" width="18" height="24" rx="9" className="fill-night-950 stroke-night-700" strokeWidth="2.5" />
          <Led x={24} y={64} on={on} r={2} />
          <circle cx="24" cy="80" r="9" className="fill-night-900 stroke-night-700" strokeWidth="2.5" />
          <circle cx="24" cy="80" r="3.6" className="fill-lamp" />
        </g>
      </g>
    </Art>
  );
}

// ---------------------------------------------------------------- Decoration

/** Oxygen tank. The gauge needle follows the real oxygen left (0–1). */
export function OxygenTankArt({ level, className }: ArtProps & { level: number }) {
  const angle = -120 + Math.max(0, Math.min(1, level)) * 240;
  return (
    <Art viewBox="0 0 40 100" className={className}>
      <rect x="16" y="2" width="8" height="8" rx="2" className="fill-night-700" />
      <rect x="12" y="8" width="16" height="7" rx="2" className="fill-night-700" />
      <rect x="4" y="14" width="32" height="84" rx="16" className="fill-leaf" />
      <rect x="4" y="32" width="32" height="10" className="fill-paper" />
      <text x="20" y="39.6" textAnchor="middle" fontSize="7" fontWeight="700" className="fill-night-950 font-display">
        O2
      </text>
      <path d="M11 50V84" className="stroke-paper" strokeOpacity="0.3" strokeWidth="3" />
      <circle cx="21" cy="64" r="9" className="fill-paper stroke-night-700" strokeWidth="2" />
      <path d="M21 64V58" className="stroke-coral" strokeWidth="2" transform={`rotate(${angle} 21 64)`} />
      <circle cx="21" cy="64" r="1.6" className="fill-night-900" />
    </Art>
  );
}

/** Ceiling lamp. Coral beacon in a blackout, warm white once the power is back. */
export function CeilingLampArt({ on, className }: ArtProps & { on: boolean }) {
  return (
    <Art viewBox="0 0 60 22" className={className}>
      <rect x="27" y="0" width="6" height="6" className="fill-night-700" />
      <path d="M8 6H52L46 16H14Z" className="fill-night-700" />
      <rect x="18" y="15" width="24" height="6" rx="3" className={on ? "fill-lamp-soft" : "beacon fill-coral"} />
    </Art>
  );
}

// ---------------------------------------------------------------- Items

export function UvFlashlightArt({ className }: ArtProps) {
  return (
    <Art viewBox="0 0 64 64" className={className}>
      <g transform="rotate(-35 32 32)">
        <rect x="8" y="26" width="32" height="12" rx="6" className="fill-night-700" />
        <path d="M13 29.5v5M17.5 29.5v5" className="stroke-night-950" strokeOpacity="0.55" strokeWidth="2" />
        <rect x="21" y="23" width="8" height="4" rx="2" className="fill-lamp" />
        <rect x="37" y="22" width="15" height="20" rx="4" className="fill-night-800 stroke-night-700" strokeWidth="2.5" />
        <rect x="51" y="24" width="4.5" height="16" rx="2.25" className="fill-wire-blue" />
      </g>
    </Art>
  );
}

export function FuseArt({ className }: ArtProps) {
  return (
    <Art viewBox="0 0 100 44" className={className}>
      <rect x="6" y="14" width="10" height="16" rx="2" className="fill-night-700" />
      <rect x="84" y="14" width="10" height="16" rx="2" className="fill-night-700" />
      <rect x="12" y="10" width="76" height="24" rx="12" className="fill-metal stroke-night-700" strokeWidth="2" />
      <rect x="40" y="10" width="20" height="24" className="fill-lamp" />
      <path d="M50 2v5M62 4l-3 5M38 4l3 5" className="stroke-lamp" strokeWidth="2.5" />
    </Art>
  );
}

const ITEM_ART: Record<ItemId, (p: ArtProps) => React.ReactNode> = {
  "uv-flashlight": UvFlashlightArt,
  fuse: FuseArt,
};

export function ItemArt({ id, className }: ArtProps & { id: ItemId }) {
  const Component = ITEM_ART[id];
  return <Component className={className} />;
}

// ---------------------------------------------------------------- Room objects by id

export interface ObjectArtState {
  powerOn: boolean;
  solved: boolean;
  /** An item was already used on it (UV light on the wall, fuse in the box). */
  used: boolean;
}

export function ObjectArt({ id, powerOn, solved, used, className }: ArtProps & ObjectArtState & { id: HotspotId }) {
  switch (id) {
    case "poster":
      return <PosterArt className={className} />;
    case "plaque":
      return <PlaqueArt className={className} />;
    case "wall":
      return <CleanWallArt revealed={used} className={className} />;
    case "terminal":
      return <TerminalArt on={powerOn} className={className} />;
    case "fuse-box":
      return <FuseBoxArt on={powerOn} className={className} />;
    case "desk":
      return <DeskArt solved={solved} className={className} />;
    case "cabinet":
      return <CabinetArt solved={solved} className={className} />;
    case "door":
      return <DoorArt on={powerOn} className={className} />;
  }
}

// ---------------------------------------------------------------- Badges

/** The one lock badge. Same spot (top-right corner) on every locked object. */
export function LockBadge({ className }: ArtProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none flex size-6 items-center justify-center rounded-full bg-night-950 text-coral shadow-pin ring-2 ring-coral sm:size-7",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="size-3.5 sm:size-4">
        <rect x="5" y="11" width="14" height="10" rx="2.5" />
        <path d="M8 11V8a4 4 0 0 1 8 0v3" />
      </svg>
    </span>
  );
}

/** Shown in the same spot once an object has nothing left to give. */
export function DoneBadge({ className }: ArtProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none flex size-6 items-center justify-center rounded-full bg-leaf text-night-950 shadow-pin sm:size-7",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="size-3.5 sm:size-4">
        <path d="M5 12.5 10 17.5 19 7.5" />
      </svg>
    </span>
  );
}

/** HTML pin for memo cards in the journal and dialogs. */
export function PinDot({ className }: ArtProps) {
  return <span aria-hidden className={cn("block size-3.5 rounded-full bg-coral shadow-pin", className)} />;
}
