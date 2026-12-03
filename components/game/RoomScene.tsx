// components/game/RoomScene.tsx
// ============================================================
// The whole room drawn as ONE picture (1000 x 560 SVG units):
// back wall, two side walls in perspective, ceiling, floor,
// decoration, and the 8 game objects in their places.
//
// Pure decoration (aria-hidden). The clickable buttons, labels
// and badges are laid on top by Room.tsx, using the same
// 1000 x 560 coordinates (see SCENE in Room.tsx).
//
// Objects change with the game state: power on/off, desk open,
// wires connected, UV writing revealed, oxygen gauge.
// ============================================================

/** Colours used in the scene. The main ones match theme.css; the rest are shades for depth. */
const C = {
  night950: "#121829",
  night900: "#1a2237",
  night800: "#232e4b",
  night700: "#33416a",
  night300: "#aab4d2",
  lamp: "#f6a04d",
  lampSoft: "#ffd59a",
  coral: "#ef6f5a",
  paper: "#f3e4c4",
  leaf: "#5fa38a",
  edge: "#3d4c7a", // metal edges
  dark: "#141b30", // screens, inner panels
  plumDark: "#3d2a40",
};

export interface RoomSceneProps {
  powerOn: boolean;
  /** UV light used on the clean wall: the hidden writing shows. */
  wallRevealed: boolean;
  deskOpen: boolean;
  wiresDone: boolean;
  /** Oxygen left, 0–1. Moves the tank's gauge needle. */
  oxygen: number;
}

// ---------------------------------------------------------------- Perspective helpers
// The back wall is the rectangle 150..850 x 50..442. The side walls are
// trapezoids between the back wall's edges and the picture's edges.
// u = across the wall (0..1), v = top to bottom (0..1).

type Point = [number, number];
type WallMap = (u: number, v: number) => Point;

const round = (n: number) => Math.round(n * 10) / 10;
/** Left wall. u: 0 = picture edge, 1 = back corner. */
const leftWall: WallMap = (u, v) => {
  const top = 50 * u;
  const bottom = 560 - 118 * u;
  return [150 * u, top + v * (bottom - top)];
};
/** Right wall. u: 0 = back corner, 1 = picture edge. */
const rightWall: WallMap = (u, v) => {
  const top = 50 - 50 * u;
  const bottom = 442 + 118 * u;
  return [850 + 150 * u, top + v * (bottom - top)];
};
/** A smaller area on a wall, with its own 0..1 coordinates. */
const area =
  (wall: WallMap, u0: number, v0: number, u1: number, v1: number): WallMap =>
  (s, t) =>
    wall(u0 + (u1 - u0) * s, v0 + (v1 - v0) * t);
const points = (list: Point[]) => list.map(([x, y]) => `${round(x)},${round(y)}`).join(" ");
/** A rectangle drawn on a wall (becomes a slanted 4-sided shape). */
const quad = (m: WallMap, s0: number, t0: number, s1: number, t1: number) =>
  points([m(s0, t0), m(s1, t0), m(s1, t1), m(s0, t1)]);
/** A circle/ellipse drawn on a wall. */
const ellipse = (m: WallMap, cs: number, ct: number, rs: number, rt: number, n = 32) =>
  points(
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      return m(cs + rs * Math.cos(a), ct + rt * Math.sin(a));
    }),
  );

const DOOR = area(rightWall, 0.18, 0.28, 0.78, 1);
const EXIT_SIGN = area(rightWall, 0.3, 0.12, 0.66, 0.2);
const FIRST_AID = area(leftWall, 0.4, 0.26, 0.8, 0.38);
const CORKBOARD = area(leftWall, 0.38, 0.06, 0.82, 0.22);
const SWITCH = area(leftWall, 0.55, 0.5, 0.68, 0.56);

/** Exact position of the door on screen (Room.tsx uses it for the door's button). */
export const DOOR_BOX = (() => {
  const [x0, yTopLeft] = DOOR(0, 0);
  const [x1, yTopRight] = DOOR(1, 0);
  const [, yBottom] = DOOR(1, 1);
  return { x0: round(x0), y0: round(Math.min(yTopLeft, yTopRight)), x1: round(x1), y1: round(yBottom) };
})();

/** Draw art made at (fromX, fromY) at a new spot and size. */
function Place({ from, to, scale, children }: { from: Point; to: Point; scale: number; children: React.ReactNode }) {
  return (
    <g transform={`translate(${to[0]} ${to[1]}) scale(${scale}) translate(${-from[0]} ${-from[1]})`}>{children}</g>
  );
}

/** Small status light with a soft glow. Coral = off/locked, leaf = on/done. */
function Led({ x, y, on, r = 3 }: { x: number; y: number; on: boolean; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r * 3} fill={on ? "url(#rs-led-on)" : "url(#rs-led-off)"} />
      <circle cx={x} cy={y} r={r} fill={on ? C.leaf : C.coral} />
    </g>
  );
}

// ---------------------------------------------------------------- Scene

export function RoomScene({ powerOn, wallRevealed, deskOpen, wiresDone, oxygen }: RoomSceneProps) {
  return (
    <svg viewBox="0 0 1000 560" aria-hidden focusable="false" className="absolute inset-0 size-full">
      <Defs />
      <Shell powerOn={powerOn} />
      <LeftWallDecor />
      <ExitDoor powerOn={powerOn} />

      {/* Emergency beacon (blackout) or nothing once the power is back */}
      {!powerOn && (
        <g>
          <circle className="beacon" cx="770" cy="62" r="70" fill="url(#rs-beacon-glow)" />
          <rect x="750" y="62" width="40" height="7" rx="2" fill={C.night700} />
          <path d="M754 62a16 16 0 0 1 32 0z" fill="url(#rs-dome)" />
          <path
            d="M760 58a9 9 0 0 1 7-8"
            fill="none"
            stroke="#fff"
            strokeOpacity="0.6"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Warm glow from the desk lamp */}
      <circle cx="372" cy="268" r="150" fill="url(#rs-lamp-glow)" />

      <Place from={[70, 60]} to={[180, 85]} scale={0.8}>
        <Poster />
      </Place>
      <WallClock />
      <Shelf />
      <Place from={[400, 55]} to={[455, 78]} scale={0.857}>
        <CleanWall revealed={wallRevealed} />
      </Place>
      {/* Cable from the fuse box down to the wiring cabinet */}
      <rect x="648" y="188" width="7" height="84" fill="url(#rs-metal-v)" />
      <Place from={[600, 84]} to={[615, 100]} scale={0.8}>
        <FuseBox on={powerOn} />
      </Place>
      <Place from={[230, 96]} to={[718, 150]} scale={0.85}>
        <Plaque />
      </Place>

      <FloorShadows />
      <Place from={[440, 260]} to={[600, 270]} scale={0.86}>
        <WiringCabinet done={wiresDone} />
      </Place>
      <Place from={[34, 350]} to={[170, 320]} scale={1.126}>
        <Desk open={deskOpen} />
      </Place>
      <PcTower on={powerOn} />
      <Monitor on={powerOn} />
      <DeskLamp />
      <Chair />
      <TrashBin />
      <Place from={[600, 334]} to={[532, 330]} scale={0.85}>
        <OxygenTank level={oxygen} />
      </Place>
      <FireExtinguisher />
      <Crates />
    </svg>
  );
}

// ---------------------------------------------------------------- Shared gradients, patterns, filters

function Defs() {
  return (
    <defs>
      <linearGradient id="rs-wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2a385f" />
        <stop offset="0.75" stopColor="#222d4d" />
        <stop offset="1" stopColor="#1b2440" />
      </linearGradient>
      <linearGradient id="rs-side-l" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#161e36" />
        <stop offset="1" stopColor="#202a4a" />
      </linearGradient>
      <linearGradient id="rs-side-r" x1="1" y1="0" x2="0" y2="0">
        <stop offset="0" stopColor="#161e36" />
        <stop offset="1" stopColor="#202a4a" />
      </linearGradient>
      <linearGradient id="rs-floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#202a48" />
        <stop offset="1" stopColor={C.night950} />
      </linearGradient>
      <linearGradient id="rs-grime" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0e1424" stopOpacity="0" />
        <stop offset="1" stopColor="#0e1424" stopOpacity="0.45" />
      </linearGradient>
      <linearGradient id="rs-metal" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#34436f" />
        <stop offset="0.5" stopColor="#26325a" />
        <stop offset="1" stopColor="#1c2544" />
      </linearGradient>
      <linearGradient id="rs-metal-v" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#1e2848" />
        <stop offset="0.35" stopColor="#34446f" />
        <stop offset="1" stopColor="#1e2848" />
      </linearGradient>
      <linearGradient id="rs-brass" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffc06e" />
        <stop offset="0.45" stopColor="#e9953f" />
        <stop offset="1" stopColor="#b8692a" />
      </linearGradient>
      <linearGradient id="rs-paper" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fbf0d6" />
        <stop offset="1" stopColor="#e3cfa6" />
      </linearGradient>
      <linearGradient id="rs-wood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#7a5679" />
        <stop offset="1" stopColor="#553b57" />
      </linearGradient>
      <linearGradient id="rs-wood-side" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#4a334c" />
        <stop offset="1" stopColor="#5e4260" />
      </linearGradient>
      <linearGradient id="rs-glass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#3b4f86" />
        <stop offset="0.5" stopColor="#16203a" />
        <stop offset="1" stopColor="#0e1424" />
      </linearGradient>
      <linearGradient id="rs-tank" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#2f6653" />
        <stop offset="0.35" stopColor="#6fb59a" />
        <stop offset="0.6" stopColor="#4a8f76" />
        <stop offset="1" stopColor="#2a5a49" />
      </linearGradient>
      <linearGradient id="rs-crate" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#a7774a" />
        <stop offset="1" stopColor="#7c5534" />
      </linearGradient>
      <linearGradient id="rs-cone" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffe2b0" stopOpacity="0.6" />
        <stop offset="1" stopColor={C.lampSoft} stopOpacity="0.04" />
      </linearGradient>
      <linearGradient id="rs-ceiling-cone" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff4dc" stopOpacity="0.3" />
        <stop offset="1" stopColor="#fff4dc" stopOpacity="0" />
      </linearGradient>
      <radialGradient id="rs-lamp-glow">
        <stop offset="0" stopColor={C.lampSoft} stopOpacity="0.42" />
        <stop offset="1" stopColor={C.lampSoft} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="rs-floor-pool">
        <stop offset="0" stopColor={C.lampSoft} stopOpacity="0.22" />
        <stop offset="1" stopColor={C.lampSoft} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="rs-beacon-glow">
        <stop offset="0" stopColor={C.coral} stopOpacity="0.55" />
        <stop offset="1" stopColor={C.coral} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="rs-led-off">
        <stop offset="0" stopColor={C.coral} stopOpacity="0.8" />
        <stop offset="1" stopColor={C.coral} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="rs-led-on">
        <stop offset="0" stopColor={C.leaf} stopOpacity="0.8" />
        <stop offset="1" stopColor={C.leaf} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="rs-exit-glow">
        <stop offset="0" stopColor={C.leaf} stopOpacity="0.45" />
        <stop offset="1" stopColor={C.leaf} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="rs-uv-glow">
        <stop offset="0" stopColor="#9b8cff" stopOpacity="0.45" />
        <stop offset="1" stopColor="#9b8cff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="rs-dome" cx="0.35" cy="0.3" r="0.8">
        <stop offset="0" stopColor="#ffb3a6" />
        <stop offset="0.5" stopColor={C.coral} />
        <stop offset="1" stopColor="#a83b2c" />
      </radialGradient>
      <pattern id="rs-scan" width="4" height="4" patternUnits="userSpaceOnUse">
        <rect width="4" height="2" fill="#fff" fillOpacity="0.04" />
      </pattern>
      <pattern id="rs-mesh" width="8" height="8" patternUnits="userSpaceOnUse">
        <path d="M0 0L8 8M8 0L0 8" stroke={C.night300} strokeOpacity="0.25" strokeWidth="0.8" />
      </pattern>
      {/* Fine grain so flat walls don't look plastic */}
      <filter id="rs-noise" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" />
        <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.05 0" />
      </filter>
      <filter id="rs-shadow" x="-20%" y="-20%" width="140%" height="150%">
        <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#000" floodOpacity="0.45" />
      </filter>
      <filter id="rs-soft">
        <feGaussianBlur stdDeviation="3" />
      </filter>
      <filter id="rs-uv-ink" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="1.6" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  );
}

// ---------------------------------------------------------------- Walls, floor, ceiling

function Shell({ powerOn }: { powerOn: boolean }) {
  // Floor tile lines all meet at the vanishing point (500, 167).
  const tileLines = [150, 250, 350, 450, 550, 650, 750, 850]
    .map((x) => `M${x} 442L${round(500 + (x - 500) * 1.429)} 560`)
    .join("");
  return (
    <g>
      {/* Ceiling */}
      <polygon points="0,0 1000,0 850,50 150,50" fill={C.night950} />
      {/* Back wall with panel seams, grime near the floor, grain, baseboard */}
      <rect x="150" y="50" width="700" height="392" fill="url(#rs-wall)" />
      <path d="M150 250H850M383 50V442M617 50V442" stroke={C.night950} strokeOpacity="0.35" strokeWidth="3" />
      <path d="M150 253H850M386 50V442M620 50V442" stroke="#fff" strokeOpacity="0.04" strokeWidth="1.5" />
      <rect x="150" y="340" width="700" height="102" fill="url(#rs-grime)" />
      <rect x="150" y="50" width="700" height="392" filter="url(#rs-noise)" />
      <rect x="150" y="432" width="700" height="10" fill="#2c3961" />
      {/* Side walls */}
      <polygon points="0,0 150,50 150,442 0,560" fill="url(#rs-side-l)" />
      <polygon points="1000,0 850,50 850,442 1000,560" fill="url(#rs-side-r)" />
      <polygon points="0,0 150,50 150,442 0,560" filter="url(#rs-noise)" />
      <polygon points="1000,0 850,50 850,442 1000,560" filter="url(#rs-noise)" />
      <path d="M150 50V442M850 50V442M0 0L150 50M1000 0L850 50" stroke="#0e1424" strokeWidth="3" />
      {/* Floor */}
      <polygon points="0,560 150,442 850,442 1000,560" fill="url(#rs-floor)" />
      <g stroke={C.night300} strokeOpacity="0.08" strokeWidth="2">
        <path d={tileLines} />
        <path d="M135 454H865M104 478H896M58 514H942" />
      </g>
      <ellipse cx="360" cy="478" rx="190" ry="34" fill="url(#rs-floor-pool)" />

      {/* Darkness of the blackout. Lifts when the power comes back. Objects are drawn on top, so they stay readable. */}
      <rect
        width="1000"
        height="560"
        fill={C.night950}
        style={{ opacity: powerOn ? 0 : 0.35, transition: "opacity 1s ease" }}
      />

      {/* Ceiling strip light (off in the blackout) + vent */}
      <polygon points="400,20 600,20 592,32 408,32" fill={C.night800} />
      <polygon points="410,24 590,24 586,30 414,30" fill={powerOn ? "#fff4dc" : "#3a4877"} />
      {powerOn && <polygon points="414,30 586,30 760,442 240,442" fill="url(#rs-ceiling-cone)" />}
      <path d="M430 0V20M570 0V20" stroke={C.night700} strokeWidth="2" />
      <polygon points="700,14 780,14 770,30 705,30" fill={C.night900} />
      <path d="M712 19H770M710 25H772" stroke={C.night700} strokeWidth="2" />
    </g>
  );
}

function LeftWallDecor() {
  return (
    <g>
      {/* Pipe running down the corner */}
      <polygon points={quad(leftWall, 0.88, 0, 0.93, 1)} fill="#2c3961" />
      {/* Corkboard with notes */}
      <polygon points={quad(CORKBOARD, 0, 0, 1, 1)} fill="#3a2f2a" />
      <polygon points={quad(CORKBOARD, 0.05, 0.08, 0.95, 0.92)} fill="#a07a52" />
      <polygon points={quad(CORKBOARD, 0.12, 0.18, 0.42, 0.62)} fill={C.paper} />
      <polygon points={quad(CORKBOARD, 0.52, 0.28, 0.86, 0.78)} fill={C.lampSoft} />
      {/* First-aid box */}
      <polygon points={quad(FIRST_AID, 0, 0, 1, 1)} fill="#e9e2d2" />
      <polygon points={quad(FIRST_AID, 0, 0, 1, 0.12)} fill="#fff" fillOpacity="0.5" />
      <polygon points={quad(FIRST_AID, 0.42, 0.2, 0.58, 0.8)} fill={C.coral} />
      <polygon points={quad(FIRST_AID, 0.28, 0.42, 0.72, 0.58)} fill={C.coral} />
      {/* Light switch */}
      <polygon points={quad(SWITCH, 0, 0, 1, 1)} fill="#46568a" />
      <polygon points={quad(SWITCH, 0.3, 0.25, 0.7, 0.75)} fill={C.night950} />
    </g>
  );
}

function ExitDoor({ powerOn }: { powerOn: boolean }) {
  // Hazard stripes along the bottom of the door, following the wall's slant.
  const stripes = Array.from({ length: 9 }, (_, i) =>
    points([
      DOOR(0.08 + i * 0.11, 0.87),
      DOOR(0.13 + i * 0.11, 0.87),
      DOOR(0.06 + i * 0.11, 1),
      DOOR(0.01 + i * 0.11, 1),
    ]),
  );
  const [signX, signY] = EXIT_SIGN(0.17, 0.78);
  return (
    <g>
      {/* EXIT sign */}
      <polygon points={quad(rightWall, 0.25, 0.08, 0.71, 0.24)} fill="url(#rs-exit-glow)" />
      <polygon points={quad(EXIT_SIGN, 0, 0, 1, 1)} fill="#0f1a1f" stroke={C.leaf} strokeWidth="2" />
      <text
        className="font-display"
        fontWeight="700"
        fontSize="15"
        letterSpacing="2"
        fill="#7fd1b2"
        transform={`matrix(0.55 -0.27 0 1 ${round(signX)} ${round(signY)})`}
      >
        EXIT
      </text>
      <g filter="url(#rs-shadow)">
        {/* Frame and door leaf */}
        <polygon points={quad(DOOR, -0.06, -0.04, 1.06, 1)} fill={C.night700} />
        <polygon points={quad(DOOR, 0.04, 0.02, 0.96, 1)} fill="url(#rs-metal)" stroke={C.edge} strokeWidth="2" />
        {/* Wired-glass window */}
        <polygon points={ellipse(DOOR, 0.5, 0.17, 0.2, 0.11)} fill={C.dark} />
        <polygon points={ellipse(DOOR, 0.5, 0.17, 0.16, 0.095)} fill="url(#rs-glass)" />
        <polygon points={ellipse(DOOR, 0.5, 0.17, 0.16, 0.095)} fill="url(#rs-mesh)" />
        {/* Status light: green once there's power */}
        <polygon
          points={ellipse(DOOR, 0.5, 0.36, 0.12, 0.04, 16)}
          fill={powerOn ? "url(#rs-led-on)" : "url(#rs-led-off)"}
        />
        <polygon points={ellipse(DOOR, 0.5, 0.36, 0.06, 0.02, 16)} fill={powerOn ? C.leaf : C.coral} />
        {/* Override dial */}
        <polygon points={ellipse(DOOR, 0.5, 0.5, 0.26, 0.085)} fill={C.dark} stroke="#46568a" strokeWidth="3" />
        <polygon points={ellipse(DOOR, 0.5, 0.5, 0.12, 0.04)} fill={C.lamp} />
        {/* Handle */}
        <polygon points={quad(DOOR, 0.8, 0.58, 0.88, 0.7)} fill={C.night300} />
        {stripes.map((p) => (
          <polygon key={p} points={p} fill={C.lamp} />
        ))}
        <polygon points={quad(DOOR, 0.04, 0.86, 0.96, 0.875)} fill={C.night950} />
      </g>
    </g>
  );
}

function FloorShadows() {
  return (
    <g fill="#000" filter="url(#rs-soft)" opacity="0.45">
      <ellipse cx="295" cy="456" rx="135" ry="6" />
      <ellipse cx="651" cy="453" rx="58" ry="5" />
      <ellipse cx="552" cy="449" rx="26" ry="4" />
      <ellipse cx="490" cy="453" rx="22" ry="4" />
      <ellipse cx="820" cy="453" rx="16" ry="3" />
    </g>
  );
}

// ---------------------------------------------------------------- Game objects (drawn at their original size, placed with <Place>)

/** Old safety poster. A yellow sticky note peeks out from behind the peeling corner. */
function Poster() {
  return (
    <g transform="rotate(-3 120 130)" filter="url(#rs-shadow)">
      <rect x="70" y="60" width="100" height="140" rx="5" fill="url(#rs-paper)" />
      <rect x="70" y="60" width="100" height="140" rx="5" filter="url(#rs-noise)" />
      <rect x="78" y="70" width="84" height="22" rx="4" fill={C.coral} />
      <rect x="78" y="70" width="84" height="6" rx="3" fill="#fff" fillOpacity="0.18" />
      <text
        x="120"
        y="86"
        textAnchor="middle"
        className="font-display"
        fontWeight="700"
        fontSize="13"
        fill="#fbf0d6"
        letterSpacing="1.5"
      >
        SAFETY
      </text>
      <path d="M120 100L150 151H90Z" fill={C.lamp} stroke={C.night900} strokeWidth="4.5" strokeLinejoin="round" />
      <path d="M120 108L104 136" stroke="#fff" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
      <rect x="117" y="116" width="6" height="19" rx="3" fill={C.night900} />
      <circle cx="120" cy="142" r="3.5" fill={C.night900} />
      <g fill="#7d86a6" opacity="0.75">
        <rect x="82" y="160" width="76" height="4.5" rx="2" />
        <rect x="82" y="169" width="60" height="4.5" rx="2" />
        <rect x="82" y="178" width="68" height="4.5" rx="2" />
      </g>
      <circle cx="96" cy="128" r="9" fill="#b98e4f" opacity="0.18" />
      <rect
        x="62"
        y="56"
        width="26"
        height="10"
        rx="1.5"
        fill={C.paper}
        fillOpacity="0.65"
        transform="rotate(-35 75 61)"
      />
      <rect
        x="152"
        y="56"
        width="26"
        height="10"
        rx="1.5"
        fill={C.paper}
        fillOpacity="0.65"
        transform="rotate(35 165 61)"
      />
      {/* Peeling corner: dark gap, the sticky note behind it, then the curled flap */}
      <path d="M140 200L170 170V200Z" fill={C.night950} />
      <path d="M152 200L170 182V200Z" fill={C.lampSoft} />
      <path d="M140 200C150 188 158 180 170 170C162 184 156 192 140 200Z" fill="#d2bb8c" />
      <path d="M140 200C152 190 160 182 170 170" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="1.5" />
    </g>
  );
}

function Plaque() {
  return (
    <g filter="url(#rs-shadow)">
      <rect x="230" y="96" width="120" height="52" rx="8" fill="url(#rs-brass)" />
      <rect
        x="231.5"
        y="97.5"
        width="117"
        height="49"
        rx="7"
        fill="none"
        stroke="#ffe0a8"
        strokeOpacity="0.6"
        strokeWidth="1.5"
      />
      <rect
        x="240"
        y="105"
        width="100"
        height="34"
        rx="4"
        fill="none"
        stroke="#8f4f1d"
        strokeOpacity="0.55"
        strokeWidth="2"
      />
      {/* Engraved text: a light copy 1 unit lower makes it look cut into the brass */}
      <text
        x="290"
        y="128"
        textAnchor="middle"
        className="font-display"
        fontWeight="700"
        fontSize="14"
        fill="#ffe0a8"
        opacity="0.7"
      >
        STATION 9
      </text>
      <text x="290" y="127" textAnchor="middle" className="font-display" fontWeight="700" fontSize="14" fill="#5a3212">
        STATION 9
      </text>
      <path d="M262 133H318" stroke="#5a3212" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
      <path d="M300 97L318 97L278 147L260 147Z" fill="#fff" fillOpacity="0.12" />
      {[
        [237, 103],
        [343, 103],
        [237, 141],
        [343, 141],
      ].map(([cx, cy]) => (
        <g key={`${cx}-${cy}`}>
          <circle cx={cx} cy={cy} r="3" fill="#8f4f1d" />
          <path d={`M${cx - 2} ${cy}h4`} stroke="#ffe0a8" strokeWidth="1.2" />
        </g>
      ))}
    </g>
  );
}

/** Grimy wall panel with one spotless square. After the UV light: the wire order glows on it. */
function CleanWall({ revealed }: { revealed: boolean }) {
  return (
    <g>
      <rect x="400" y="55" width="140" height="150" rx="10" fill="#26335a" stroke="#3a4a7a" strokeWidth="2" />
      <rect x="400" y="55" width="140" height="150" rx="10" filter="url(#rs-noise)" />
      <g fill={C.night950} opacity="0.35">
        <path d="M408 70c4 30 2 70 6 128h10c-4-50-2-90-8-128z" />
        <path d="M520 62c3 40 6 80 4 136h9c0-56-3-96-6-136z" />
        <ellipse cx="470" cy="196" rx="60" ry="8" />
      </g>
      <rect x="428" y="84" width="84" height="92" rx="8" fill={revealed ? "#2e2c6a" : "#3d5089"} />
      <rect
        x="428"
        y="84"
        width="84"
        height="92"
        rx="8"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.18"
        strokeWidth="1.5"
      />
      {revealed ? (
        <g>
          <circle cx="470" cy="130" r="60" fill="url(#rs-uv-glow)" />
          <g className="font-display" fontWeight="700" fontSize="13" textAnchor="middle" filter="url(#rs-uv-ink)">
            <text x="470" y="112" fill="#ff9d94">
              RED → 3
            </text>
            <text x="470" y="136" fill="#9cc2ff">
              BLUE → 1
            </text>
            <text x="470" y="160" fill="#ffe58f">
              YELLOW → 2
            </text>
          </g>
        </g>
      ) : (
        <path
          d="M438 166L478 92M456 172L500 92"
          stroke="#fff"
          strokeOpacity="0.16"
          strokeWidth="7"
          strokeLinecap="round"
        />
      )}
      {[
        [412, 67],
        [528, 67],
        [412, 193],
        [528, 193],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3.5" fill="#4a5c94" />
      ))}
    </g>
  );
}

/** Fuse box. Blackout: breakers down, empty fuse slot. Power on: fuse in, breakers up, green light. */
function FuseBox({ on }: { on: boolean }) {
  return (
    <g>
      <rect x="641" y="31" width="8" height="54" fill="url(#rs-metal-v)" />
      <rect x="637" y="46" width="16" height="5" rx="2" fill={C.night900} />
      <rect x="637" y="66" width="16" height="5" rx="2" fill={C.night900} />
      <g filter="url(#rs-shadow)">
        <rect x="600" y="84" width="90" height="112" rx="10" fill="url(#rs-metal)" stroke={C.edge} strokeWidth="2" />
        <rect x="601" y="85" width="88" height="4" rx="2" fill="#fff" fillOpacity="0.1" />
        <rect x="596" y="100" width="6" height="16" rx="2" fill="#4a5a8a" />
        <rect x="596" y="160" width="6" height="16" rx="2" fill="#4a5a8a" />
        <rect x="612" y="96" width="66" height="60" rx="6" fill={C.dark} />
        {/* Two breaker switches */}
        {[618, 634].map((x) => (
          <g key={x}>
            <rect x={x} y="104" width="12" height="22" rx="3" fill={C.night800} />
            <rect x={x + 2} y={on ? 106 : 116} width="8" height="8" rx="1.5" fill={C.night300} />
          </g>
        ))}
        {on ? (
          // The spare fuse, in place
          <g>
            <rect x="650" y="104" width="22" height="22" rx="4" fill="#0b0f1c" />
            <rect x="652" y="109" width="18" height="12" rx="6" fill="#d8deec" />
            <rect x="658" y="109" width="6" height="12" fill={C.lamp} />
          </g>
        ) : (
          // Empty slot, outlined in red
          <g>
            <rect
              x="650"
              y="104"
              width="22"
              height="22"
              rx="4"
              fill="#0b0f1c"
              stroke={C.coral}
              strokeWidth="1.5"
              strokeDasharray="3 2"
            />
            <path d="M661 108L655 116H660L657 122L665 114H660Z" fill={C.lamp} />
          </g>
        )}
        <rect x="618" y="132" width="54" height="4" rx="2" fill={C.night800} />
        <rect x="618" y="140" width="54" height="4" rx="2" fill={C.night800} />
        <rect x="614" y="164" width="62" height="20" rx="5" fill="#0b0f1c" />
        <path
          d={on ? "M620 174h36" : "M620 174h9l4-6 5 12 4-6h14"}
          fill="none"
          stroke={on ? C.leaf : C.coral}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Led x={668} y={174} on={on} r={2.5} />
      </g>
    </g>
  );
}

/** Wiring cabinet. Unsolved: three wires hang loose. Solved: each wire plugged into its socket. */
function WiringCabinet({ done }: { done: boolean }) {
  return (
    <g filter="url(#rs-shadow)">
      <rect x="440" y="260" width="120" height="210" rx="10" fill="url(#rs-metal)" stroke={C.edge} strokeWidth="2" />
      <rect x="441" y="261" width="118" height="4" rx="2" fill="#fff" fillOpacity="0.1" />
      <rect x="436" y="285" width="6" height="22" rx="2" fill="#4a5a8a" />
      <rect x="436" y="420" width="6" height="22" rx="2" fill="#4a5a8a" />
      {/* High-voltage sticker */}
      <rect x="476" y="275" width="48" height="48" rx="6" fill={C.lamp} />
      <path d="M500 282L519 315H481Z" fill="none" stroke={C.night950} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M502 291L494 305H501L497 313L507 299H500Z" fill={C.night950} />
      <rect x="460" y="332" width="80" height="4" rx="2" fill={C.dark} />
      <rect x="460" y="342" width="80" height="4" rx="2" fill={C.dark} />
      {/* Wire window: terminals on the left, numbered sockets 1-3 on the right */}
      <rect x="456" y="356" width="88" height="98" rx="8" fill="#0e1424" stroke={C.night700} strokeWidth="1.5" />
      <rect x="462" y="368" width="12" height="80" rx="3" fill={C.night700} />
      <rect x="524" y="368" width="14" height="80" rx="3" fill={C.night700} />
      {done ? (
        <g fill="none" strokeLinecap="round">
          <path d="M470 378C505 378 493 438 528 438" stroke="#ef4444" strokeWidth="6" />
          <path d="M470 408C505 408 493 378 528 378" stroke="#3b82f6" strokeWidth="6" />
          <path d="M470 438C505 438 493 408 528 408" stroke="#facc15" strokeWidth="6" />
          <path d="M470 376C505 376 493 436 528 436" stroke="#ff8a80" strokeWidth="2" />
          <path d="M470 406C505 406 493 376 528 376" stroke="#8ab8ff" strokeWidth="2" />
          <path d="M470 436C505 436 493 406 528 406" stroke="#ffe08a" strokeWidth="2" />
        </g>
      ) : (
        <g fill="none" strokeLinecap="round" strokeWidth="6">
          <path d="M470 378C492 390 466 410 486 426" stroke="#ef4444" />
          <path d="M470 408C494 418 474 436 496 444" stroke="#3b82f6" />
          <path d="M470 438C484 440 500 434 506 446" stroke="#facc15" />
          <circle cx="486" cy="426" r="3.5" fill="#ef4444" stroke="none" />
          <circle cx="496" cy="444" r="3.5" fill="#3b82f6" stroke="none" />
          <circle cx="506" cy="446" r="3.5" fill="#facc15" stroke="none" />
        </g>
      )}
      <circle cx="468" cy="378" r="4.5" fill="#ef4444" />
      <circle cx="468" cy="408" r="4.5" fill="#3b82f6" />
      <circle cx="468" cy="438" r="4.5" fill="#facc15" />
      <g className="font-display" fontWeight="700" fontSize="9" fill={C.paper} textAnchor="middle">
        <text x="531" y="381">
          1
        </text>
        <text x="531" y="411">
          2
        </text>
        <text x="531" y="441">
          3
        </text>
      </g>
      <rect x="546" y="356" width="6" height="26" rx="3" fill={C.night300} />
      <Led x={550} y={444} on={done} r={2.5} />
    </g>
  );
}

/** Desk with a keypad-locked drawer. The keypad screen shows OPEN once solved. */
function Desk({ open }: { open: boolean }) {
  return (
    <g filter="url(#rs-shadow)">
      <rect x="34" y="350" width="222" height="16" rx="4" fill="url(#rs-wood)" />
      <rect x="34" y="350" width="222" height="3" rx="1.5" fill="#fff" fillOpacity="0.18" />
      <path d="M44 358H120M140 361H230" stroke={C.plumDark} strokeOpacity="0.5" strokeWidth="1.2" />
      <rect x="48" y="366" width="12" height="104" rx="3" fill="url(#rs-wood-side)" />
      <rect
        x="140"
        y="366"
        width="106"
        height="104"
        rx="6"
        fill="url(#rs-wood-side)"
        stroke={C.plumDark}
        strokeWidth="2"
      />
      {[412, 440].map((y) => (
        <g key={y}>
          <rect x="146" y={y} width="94" height="24" rx="4" fill="#553b57" stroke={C.plumDark} strokeWidth="1.5" />
          <rect x="178" y={y + 9} width="30" height="5" rx="2.5" fill="#e3cfa6" />
        </g>
      ))}
      {/* Keypad */}
      <rect x="150" y="374" width="86" height="32" rx="6" fill="#0e1424" stroke={C.night700} strokeWidth="1.5" />
      {[0, 1, 2].map((row) =>
        [0, 1, 2].map((col) => (
          <rect
            key={`${row}${col}`}
            x={156 + col * 9}
            y={379 + row * 8}
            width="7"
            height="6"
            rx="1.5"
            fill={C.night700}
          />
        )),
      )}
      <rect x="188" y="381" width="42" height="16" rx="3" fill={open ? "#0d2a22" : "#2a0f0d"} />
      <text
        x="209"
        y="393"
        textAnchor="middle"
        fontFamily="ui-monospace, monospace"
        fontWeight="700"
        fontSize="11"
        letterSpacing="1.5"
        fill={open ? C.leaf : C.coral}
      >
        {open ? "OPEN" : "----"}
      </text>
      <circle cx="226" cy="401" r="2" fill={open ? C.leaf : C.coral} />
    </g>
  );
}

/** Monitor standing on the desk (the "Computer Terminal"). */
function Monitor({ on }: { on: boolean }) {
  return (
    <g filter="url(#rs-shadow)">
      <rect x="222" y="300" width="18" height="14" fill={C.night700} />
      <rect x="204" y="312" width="54" height="8" rx="3" fill={C.night700} />
      <rect x="185" y="238" width="92" height="66" rx="8" fill="url(#rs-metal)" stroke={C.edge} strokeWidth="2" />
      <rect x="193" y="246" width="76" height="50" rx="5" fill={on ? "#141d33" : "url(#rs-glass)"} />
      <rect x="193" y="246" width="76" height="50" rx="5" fill="url(#rs-scan)" />
      {on ? (
        <g>
          <path d="M201 258H247M201 268H237M201 278H229" stroke={C.lamp} strokeWidth="3" strokeLinecap="round" />
          <rect className="blink" x="233" y="273" width="6" height="9" rx="1" fill={C.lamp} />
        </g>
      ) : (
        <g>
          <path d="M200 290L226 250H240L214 290Z" fill="#fff" fillOpacity="0.08" />
          <text
            x="231"
            y="275"
            textAnchor="middle"
            fontFamily="ui-monospace, monospace"
            fontSize="8"
            fill={C.coral}
            fillOpacity="0.6"
          >
            NO POWER
          </text>
        </g>
      )}
      <circle cx="268" cy="299" r="2" fill={on ? C.leaf : C.coral} />
    </g>
  );
}

// ---------------------------------------------------------------- Decoration

function PcTower({ on }: { on: boolean }) {
  return (
    <g filter="url(#rs-shadow)">
      <rect x="182" y="346" width="44" height="106" rx="6" fill="url(#rs-metal)" stroke={C.edge} strokeWidth="1.5" />
      <rect x="190" y="356" width="28" height="5" rx="2" fill={C.dark} />
      <rect x="190" y="366" width="28" height="5" rx="2" fill={C.dark} />
      <Led x={204} y={434} on={on} r={2.2} />
    </g>
  );
}

function DeskLamp() {
  return (
    <g>
      <path d="M352 272L366 266L414 320H300Z" fill="url(#rs-cone)" />
      <rect x="318" y="313" width="50" height="8" rx="1.5" fill="#fbf0d6" transform="rotate(-4 343 317)" />
      <ellipse cx="400" cy="319" rx="14" ry="3.5" fill={C.night700} />
      <path
        d="M400 317L406 280L374 262"
        fill="none"
        stroke="#3a4877"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M380 252L346 266L354 279L386 264Z" fill={C.lamp} />
      <ellipse cx="358" cy="272" rx="7" ry="4" fill="#fff4dc" transform="rotate(-24 358 272)" />
    </g>
  );
}

/** Stopped wall clock: the blackout hit at 9:47. */
function WallClock() {
  return (
    <g filter="url(#rs-shadow)">
      <circle cx="350" cy="128" r="30" fill={C.night700} />
      <circle cx="350" cy="128" r="25" fill="#fbf0d6" />
      <path d="M350 106v4M350 146v4M328 128h4M368 128h4" stroke={C.night900} strokeWidth="2" strokeLinecap="round" />
      <path d="M350 128L338 124M350 128L360 113" stroke={C.night900} strokeWidth="3" strokeLinecap="round" />
      <circle cx="350" cy="128" r="2.5" fill={C.coral} />
      <path d="M333 112L344 122L340 131" fill="none" stroke="#7d86a6" strokeWidth="1.2" />
    </g>
  );
}

function Shelf() {
  return (
    <g filter="url(#rs-shadow)">
      <rect x="300" y="205" width="104" height="7" rx="2" fill="#644866" />
      <rect x="306" y="176" width="13" height="29" rx="2" fill={C.coral} />
      <rect x="321" y="172" width="13" height="33" rx="2" fill={C.leaf} />
      <rect x="336" y="178" width="13" height="27" rx="2" fill={C.lamp} />
      <rect x="358" y="182" width="12" height="25" rx="2" fill={C.night300} transform="rotate(-18 364 205)" />
      <rect x="380" y="192" width="20" height="13" rx="3" fill={C.night700} />
    </g>
  );
}

function Chair() {
  return (
    <g filter="url(#rs-shadow)">
      <rect x="238" y="330" width="46" height="50" rx="12" fill="#3a2f45" />
      <rect x="242" y="334" width="38" height="8" rx="4" fill="#fff" fillOpacity="0.08" />
      <rect x="230" y="380" width="62" height="12" rx="6" fill="#4a3a57" />
      <rect x="257" y="392" width="8" height="40" fill={C.night700} />
      <path
        d="M261 432L232 446M261 432L290 446M261 432V448"
        stroke={C.night700}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <g fill={C.night950}>
        <circle cx="232" cy="448" r="4" />
        <circle cx="290" cy="448" r="4" />
        <circle cx="261" cy="450" r="4" />
      </g>
    </g>
  );
}

function TrashBin() {
  return (
    <g filter="url(#rs-shadow)">
      <path d="M472 408H508L503 452H477Z" fill="url(#rs-metal-v)" />
      <rect x="470" y="404" width="40" height="6" rx="3" fill="#46568a" />
      <circle cx="484" cy="402" r="6" fill="#fbf0d6" />
      <circle cx="496" cy="403" r="5" fill="#e3cfa6" />
    </g>
  );
}

/** Oxygen tank. The gauge needle follows the real oxygen left. */
function OxygenTank({ level }: { level: number }) {
  const angle = -120 + Math.max(0, Math.min(1, level)) * 240;
  return (
    <g filter="url(#rs-shadow)">
      <rect x="614" y="344" width="22" height="20" rx="4" fill="url(#rs-metal-v)" />
      <rect x="606" y="334" width="38" height="11" rx="4" fill={C.night300} />
      <circle cx="648" cy="339" r="5" fill={C.coral} />
      <rect x="600" y="362" width="50" height="108" rx="22" fill="url(#rs-tank)" />
      <rect x="600" y="390" width="50" height="17" fill="#dce5df" />
      <text
        x="625"
        y="403"
        textAnchor="middle"
        className="font-display"
        fontWeight="700"
        fontSize="11"
        fill={C.night900}
      >
        O₂
      </text>
      <circle cx="625" cy="434" r="12" fill="#fbf0d6" stroke={C.night700} strokeWidth="3" />
      <path d="M616 434h2M632 434h2M625 425v2" stroke={C.night700} strokeWidth="1.2" />
      <path
        d="M625 434V425"
        stroke={C.coral}
        strokeWidth="2.2"
        strokeLinecap="round"
        transform={`rotate(${round(angle)} 625 434)`}
      />
      <circle cx="625" cy="434" r="1.8" fill={C.night900} />
    </g>
  );
}

function FireExtinguisher() {
  return (
    <g filter="url(#rs-shadow)">
      <rect x="810" y="380" width="22" height="72" rx="9" fill="#d84f3e" />
      <rect x="813" y="382" width="5" height="66" rx="2.5" fill="#fff" fillOpacity="0.25" />
      <rect x="810" y="408" width="22" height="14" fill={C.paper} />
      <rect x="815" y="370" width="12" height="12" rx="2" fill={C.night700} />
      <path
        d="M827 374C842 374 842 400 834 410"
        fill="none"
        stroke={C.night950}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </g>
  );
}

function Crates() {
  return (
    <g filter="url(#rs-shadow)">
      <rect x="34" y="420" width="72" height="54" rx="3" fill="url(#rs-crate)" />
      <path d="M34 438H106M34 456H106" stroke="#5e3f26" strokeWidth="2" />
      <path d="M38 424L102 470" stroke="#5e3f26" strokeWidth="4" />
      <rect x="10" y="470" width="104" height="86" rx="3" fill="url(#rs-crate)" />
      <rect x="10" y="470" width="104" height="5" fill="#fff" fillOpacity="0.15" />
      <path d="M10 498H114M10 526H114" stroke="#5e3f26" strokeWidth="2" />
      <path d="M16 476L108 550M108 476L16 550" stroke="#5e3f26" strokeWidth="4" />
      <text
        x="62"
        y="519"
        textAnchor="middle"
        className="font-display"
        fontWeight="700"
        fontSize="13"
        fill="#3d2814"
        opacity="0.6"
      >
        FRAGILE
      </text>
    </g>
  );
}
