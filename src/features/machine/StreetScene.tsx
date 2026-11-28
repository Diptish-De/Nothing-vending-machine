import type { CSSProperties } from "react";

/*
 * The street the machine stands on, drawn in one-point perspective on a 1600×900 canvas.
 * The SVG is bottom-anchored (xMidYMax slice), so canvas y maps to a fixed distance from the
 * bottom of the screen; scene.css uses the same numbers to stand the machine on the pavement.
 *
 *   y 340  horizon / vanishing point          y 384  far shopfronts meet the far sidewalk
 *   y 406  road begins     y 628  near curb   y 640+ near sidewalk (the machine stands here)
 *
 * Scale: at the machine's depth 1 m ≈ 328 canvas units (the machine is ~1.8 m tall); anything
 * farther is scaled by its distance, (y − 340) / 470. Props are drawn at that same scale.
 * Light: by day the sun sits up-left, so every shadow (class "cast") falls toward the viewer
 * and to the right. At night a multiply grade darkens everything, then light sources are
 * drawn on top of it so they stay bright.
 */

const PLUM = "#30203D";
const W = 1600;
const H = 900;
const VPX = 800;
const HZ = 340;
const FAR_BASE = 384;
const FAR_CURB = 400;
const ROAD_TOP = 406;
const NEAR_CURB = 628;
const WALK_TOP = 640;

/** x of the line from the vanishing point through (x0, y0), evaluated at height y. */
const toVP = (x0: number, y0: number, y: number) => VPX + ((x0 - VPX) * (y - HZ)) / (y0 - HZ);

/** Ground height for an equal real-world step t (0 = far edge, 1 = near edge) between two depths. */
const depthY = (yFar: number, yNear: number, t: number) => {
  const a = 1 / (yFar - HZ);
  const b = 1 / (yNear - HZ);
  return HZ + 1 / (a + (b - a) * t);
};

/** Canvas units per metre for something standing at ground height y. */
const unitsPerMetre = (y: number) => 328 * ((y - HZ) / 470);

const pts = (p: [number, number][]) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

/** Scale a prop drawn at canvas size about its base point. */
const around = (x: number, y: number, s: number) => `translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`;

/*
 * Night grade. The background is darkened by a multiply layer (#2B2560 at 60%); things drawn
 * in front of the lights (cars, near props) are painted with the same result computed here,
 * so both read as one consistent moonlit scene: channel × (1 − 0.6 + 0.6 × overlay).
 */
const NIGHT_TINT = "#2B2560";
const NIGHT_ALPHA = 0.6;
const GRADE = [16, 8, 0].map((shift) => 1 - NIGHT_ALPHA + NIGHT_ALPHA * (((parseInt(NIGHT_TINT.slice(1), 16) >> shift) & 255) / 255));

type Paint = (hex: string) => string;
const dayPaint: Paint = (hex) => hex;
const nightPaint: Paint = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [16, 8, 0].map((shift, i) => Math.round(((n >> shift) & 255) * GRADE[i]));
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
};

/* ---------------- Sky ---------------- */

const CLOUD = "M14 0A18 18 0 0 1 22-30A26 26 0 0 1 66-44A32 32 0 0 1 120-36A22 22 0 0 1 150-6Q152 0 146 0Z";

function Cloud({ x, y, s, slow = false }: { x: number; y: number; s: number; slow?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className={`cloud-drift${slow ? " is-slow" : ""}`}>
        <path d={CLOUD} fill="url(#cloud)" stroke={PLUM} strokeOpacity=".35" strokeWidth="3" strokeLinejoin="round" />
      </g>
    </g>
  );
}

/** Stars only where open sky shows through (above rooftops, clear of the moon, clouds and trees). */
const STARS: [number, number, number][] = [
  [10, 40, 1.6], [30, 150, 1.4], [205, 22, 1.8], [248, 48, 1.3], [352, 40, 1.6], [410, 14, 1.2], [468, 34, 1.7],
  [470, 120, 1.3], [500, 96, 1.5], [520, 58, 1.2], [572, 20, 1.8], [618, 44, 1.4], [640, 110, 1.6], [662, 16, 1.3],
  [700, 132, 1.2], [748, 28, 1.7], [776, 120, 1.4], [792, 50, 1.3], [820, 140, 1.5], [836, 18, 1.6], [880, 40, 1.3],
  [880, 108, 1.7], [924, 64, 1.2], [940, 128, 1.4], [968, 24, 1.6], [1012, 46, 1.3],
];

/* ---------------- Far side of the street ---------------- */

interface Facade {
  x: number;
  w: number;
  floors: 2 | 3;
  fill: string;
  trim: string;
  cols: number;
  awning?: [string, string];
  sign?: string;
  brick?: boolean;
  roof?: "tank" | "ac" | "antenna";
}

const FACADES: Facade[] = [
  { x: -30, w: 270, floors: 2, fill: "#B9A4E8", trim: "#9B85D6", cols: 3, awning: ["#FFD84D", "#F04438"], sign: "ODDS & ENDS", roof: "antenna" },
  { x: 240, w: 190, floors: 3, fill: "#F6C89A", trim: "#E3A874", cols: 2, brick: true, awning: ["#FFF2D8", "#F04438"], sign: "BAKERY" },
  { x: 430, w: 170, floors: 2, fill: "#A9E8C5", trim: "#7FCFA5", cols: 2, awning: ["#FFF2D8", "#3FAE78"], sign: "LAUNDRY", roof: "tank" },
  { x: 600, w: 400, floors: 2, fill: "#FFF2D8", trim: "#E9D5B0", cols: 5, awning: ["#C8B8FF", "#FFF2D8"], sign: "GENERAL STORE" },
  { x: 1000, w: 190, floors: 3, fill: "#FFD84D", trim: "#E8BE2E", cols: 2, awning: ["#FFF2D8", "#F04438"], sign: "CAFÉ", roof: "ac" },
  { x: 1190, w: 210, floors: 2, fill: "#F0A6A0", trim: "#DB847D", cols: 3, awning: ["#C8B8FF", "#FFF2D8"], sign: "FLOWERS" },
  { x: 1400, w: 230, floors: 3, fill: "#B9A4E8", trim: "#9B85D6", cols: 3, brick: true, awning: ["#FFD84D", "#30203D"], sign: "ARCADE" },
];

const GROUND_FLOOR = 110; // ≈ 3.6 m at this distance
const FLOOR = 92; // ≈ 3 m
const PARAPET = 18;

function facadeGeometry(f: Facade) {
  const top = FAR_BASE - GROUND_FLOOR - (f.floors - 1) * FLOOR - PARAPET;
  const floorLine = FAR_BASE - GROUND_FLOOR;
  const step = (f.w - 36) / f.cols;
  const windows: { x: number; y: number; curtain: boolean; lit: boolean }[] = [];
  for (let fl = 1; fl < f.floors; fl++) {
    for (let c = 0; c < f.cols; c++) {
      const hash = Math.abs(Math.round(f.x)) + fl * 7 + c * 3;
      windows.push({ x: f.x + 18 + step * (c + 0.5) - 15, y: floorLine - fl * FLOOR + 24, curtain: (fl + c) % 3 === 0, lit: hash % 5 > 1 });
    }
  }
  return { top, floorLine, windows, shop: { x: f.x + 12, y: FAR_BASE - 60, w: f.w * 0.56, h: 52 }, doorX: f.x + f.w - 46 };
}

function Awning({ x, w, y, colors }: { x: number; w: number; y: number; colors: [string, string] }) {
  const n = Math.max(2, Math.round(w / 14));
  const sw = w / n;
  const band = 13;
  const scallops = Array.from({ length: n }, (_, i) => `M${x + i * sw} ${y + band}a${sw / 2} ${sw / 2} 0 0 0 ${sw} 0`);
  return (
    <g>
      <rect x={x + 2} y={y + band} width={w - 4} height="12" fill={PLUM} opacity=".16" />
      {Array.from({ length: n }, (_, i) => (
        <g key={i} fill={colors[i % 2]}>
          <rect x={x + i * sw} y={y} width={sw} height={band} />
          <path d={scallops[i]} />
        </g>
      ))}
      <path d={scallops.join("")} fill="none" stroke={PLUM} strokeWidth="2" />
      <rect x={x} y={y} width={w} height={band} fill="none" stroke={PLUM} strokeWidth="2.5" />
    </g>
  );
}

function Building({ f }: { f: Facade }) {
  const { top, floorLine, windows, shop, doorX } = facadeGeometry(f);
  const signW = f.sign ? f.sign.length * 8.4 + 16 : 0;
  return (
    <g>
      <rect x={f.x} y={top} width={f.w} height={FAR_BASE - top} fill={f.fill} stroke={PLUM} strokeWidth="2.5" />
      {f.brick && <rect x={f.x} y={top} width={f.w} height={FAR_BASE - top} fill="url(#brick)" />}
      <path d={`M${f.x} ${floorLine}h${f.w}`} stroke={PLUM} strokeWidth="2" opacity=".35" />
      <rect x={f.x - 4} y={top - 3} width={f.w + 8} height="13" fill={f.trim} stroke={PLUM} strokeWidth="2.5" />

      {windows.map((w, i) => (
        <g key={i}>
          <rect x={w.x} y={w.y} width="30" height="46" fill="#BDEFF0" stroke={PLUM} strokeWidth="2" />
          {w.curtain && <rect x={w.x + 2} y={w.y + 2} width="11" height="42" fill={f.trim} />}
          <path d={`M${w.x + 21} ${w.y + 8}l-8 14`} stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".75" />
          <path d={`M${w.x} ${w.y + 23}h30`} stroke={PLUM} strokeWidth="1.5" />
          <rect x={w.x - 3} y={w.y + 46} width="36" height="5" fill={f.trim} stroke={PLUM} strokeWidth="1.5" />
        </g>
      ))}

      <rect x={shop.x} y={shop.y} width={shop.w} height={shop.h} fill="#BDEFF0" stroke={PLUM} strokeWidth="2.5" />
      <path d={`M${shop.x + shop.w / 2} ${shop.y}v${shop.h}`} stroke={PLUM} strokeWidth="2" />
      <path d={`M${f.x + 22} ${FAR_BASE - 20}l20 -30M${f.x + 30} ${FAR_BASE - 14}l8 -12`} stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".7" />
      <rect x={f.x + 8} y={FAR_BASE - 8} width={shop.w + 8} height="8" fill={f.trim} stroke={PLUM} strokeWidth="2" />
      <rect x={doorX} y={FAR_BASE - 67} width="32" height="67" fill={f.trim} stroke={PLUM} strokeWidth="2.5" />
      <rect x={doorX + 6} y={FAR_BASE - 58} width="20" height="24" fill="#BDEFF0" stroke={PLUM} strokeWidth="1.5" />
      <circle cx={doorX + 25} cy={FAR_BASE - 30} r="2.5" fill={PLUM} />

      {f.awning && <Awning x={f.x + 6} w={f.w - 12} y={FAR_BASE - 86} colors={f.awning} />}
      {f.sign && (
        <g>
          <rect x={f.x + f.w / 2 - signW / 2} y={floorLine + 3} width={signW} height="18" rx="3" fill="#FFF8EA" stroke={PLUM} strokeWidth="2" />
          <text x={f.x + f.w / 2} y={floorLine + 16.5} textAnchor="middle" fontFamily="Bungee, sans-serif" fontSize="11" fill={PLUM}>
            {f.sign}
          </text>
        </g>
      )}

      {f.roof === "tank" && (
        <g stroke={PLUM} strokeWidth="2.5">
          <path d={`M${f.x + 96} ${top - 3}l4 -18M${f.x + 128} ${top - 3}l-4 -18`} />
          <rect x={f.x + 92} y={top - 52} width="40" height="32" rx="4" fill="#C9A27E" />
          <path d={`M${f.x + 90} ${top - 52}l22 -16 22 16z`} fill="#A57E5D" strokeLinejoin="round" />
          <path d={`M${f.x + 92} ${top - 42}h40M${f.x + 92} ${top - 30}h40`} strokeWidth="1.5" />
        </g>
      )}
      {f.roof === "ac" && (
        <g stroke={PLUM} strokeWidth="2.5">
          <rect x={f.x + 34} y={top - 21} width="40" height="18" fill="#D8D2DE" />
          <circle cx={f.x + 46} cy={top - 12} r="6" fill="#B9B0C4" strokeWidth="1.5" />
        </g>
      )}
      {f.roof === "antenna" && (
        <path d={`M${f.x + 200} ${top - 3}v-44M${f.x + 188} ${top - 38}h24M${f.x + 192} ${top - 28}h16`} stroke={PLUM} strokeWidth="2.5" strokeLinecap="round" />
      )}
    </g>
  );
}

const FAR_TREE_BASE = 394;
const FAR_TREES = [520, 1110, 1545];
const FAR_TREE_LUMPS: [number, number, number][] = [
  [0, -118, 40],
  [-30, -98, 30],
  [30, -96, 32],
  [-14, -144, 30],
  [16, -142, 28],
];

function FarTree({ x }: { x: number }) {
  const b = FAR_TREE_BASE;
  return (
    <g>
      <path className="cast" d={`M${x - 6} ${b + 1}L${x + 6} ${b + 1}L${x + 52} ${b + 13}L${x + 34} ${b + 14}Z`} fill={PLUM} opacity=".16" />
      <ellipse cx={x} cy={b + 1} rx="16" ry="3.5" fill="#6B5444" stroke={PLUM} strokeWidth="1.5" />
      <path d={`M${x - 5} ${b}L${x - 3} ${b - 86}L${x + 3} ${b - 86}L${x + 5} ${b}Z`} fill="#9D6A58" stroke={PLUM} strokeWidth="2.5" strokeLinejoin="round" />
      {FAR_TREE_LUMPS.map(([dx, dy, r], i) => (
        <circle key={`o${i}`} cx={x + dx} cy={b + dy} r={r} fill="none" stroke={PLUM} strokeWidth="5" />
      ))}
      {FAR_TREE_LUMPS.map(([dx, dy, r], i) => (
        <circle key={`d${i}`} cx={x + dx} cy={b + dy} r={r} fill="#E58BB5" />
      ))}
      {FAR_TREE_LUMPS.map(([dx, dy, r], i) => (
        <circle key={`m${i}`} cx={x + dx - 5} cy={b + dy - 6} r={r - 6} fill="#F3A4C7" />
      ))}
      {FAR_TREE_LUMPS.map(([dx, dy, r], i) => (
        <circle key={`h${i}`} cx={x + dx - r * 0.35} cy={b + dy - r * 0.4} r={r * 0.28} fill="#FAD0E2" />
      ))}
    </g>
  );
}

const FAR_LAMP_BASE = 396;
const FAR_LAMPS = [330, 1300];

function FarLamp({ x }: { x: number }) {
  const b = FAR_LAMP_BASE;
  return (
    <g fill="#45355A">
      <path className="cast" d={`M${x - 2} ${b}L${x + 2} ${b}L${x + 40} ${b + 12}L${x + 36} ${b + 12}Z`} fill={PLUM} opacity=".14" />
      <rect x={x - 2.5} y={b - 150} width="5" height="150" />
      <path d={`M${x} ${b - 148}q0 -12 14 -12h4`} fill="none" stroke="#45355A" strokeWidth="5" />
      <path d={`M${x + 12} ${b - 164}h14l-3 8h-8z`} />
    </g>
  );
}

/* ---------------- Road ---------------- */

const CROSSWALK = Array.from({ length: 6 }, (_, i) => {
  const y0 = depthY(ROAD_TOP + 4, NEAR_CURB - 4, (i * 2) / 11);
  const y1 = depthY(ROAD_TOP + 4, NEAR_CURB - 4, (i * 2 + 1) / 11);
  return pts([
    [toVP(-60, NEAR_CURB, y0), y0],
    [toVP(210, NEAR_CURB, y0), y0],
    [toVP(210, NEAR_CURB, y1), y1],
    [toVP(-60, NEAR_CURB, y1), y1],
  ]);
});

/** Lane line at the road's true middle depth (not its screen middle). */
const LANE_Y = depthY(ROAD_TOP, NEAR_CURB, 0.5);

/** Each lane's visible wheel line, and the car scale there (a car is 4.2 m = 420 units at scale 1). */
const NEAR_LANE_Y = depthY(ROAD_TOP, NEAR_CURB, 0.85);
const FAR_LANE_Y = depthY(ROAD_TOP, NEAR_CURB, 0.35);
const carScale = (y: number) => unitsPerMetre(y) / 100;

interface CarProps {
  y: number;
  dir: 1 | -1;
  dur: number;
  delay: number;
  color: string;
  night: boolean;
}

function Car({ y, dir, dur, delay, color, night }: CarProps) {
  const p = night ? nightPaint : dayPaint;
  const s = carScale(y);
  const length = 420;
  // In the car's own (scaled) units it always drives toward +x; a left-bound lane is mirrored.
  const from = -(length + 80);
  const to = (W + 80) / s;
  const lane = dir === 1 ? `translate(0 ${y}) scale(${s})` : `translate(${W} ${y}) scale(${-s} ${s})`;
  const ink = p(PLUM);
  return (
    <g transform={lane}>
      <g className="car" style={{ "--from": `${from}px`, "--to": `${to}px`, "--dur": `${dur}s`, "--delay": `${delay}s` } as CSSProperties}>
        {night && <path d="M412 -52L720 -8L720 -98Z" fill="url(#headbeam)" />}
        <path className="cast" d="M30 0L410 0L446 16L66 16Z" fill={PLUM} opacity=".14" />
        <ellipse cx="216" cy="0" rx="202" ry="8" fill={PLUM} opacity=".28" />
        <path
          d="M16 -40Q14 -70 48 -74L126 -80Q166 -124 218 -126L302 -126Q342 -124 372 -80L394 -74Q416 -70 414 -40L414 -22Q414 -10 402 -10L28 -10Q16 -10 16 -22Z"
          fill={p(color)}
          stroke={ink}
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path d="M144 -82Q172 -114 216 -116L254 -116L254 -82Z" fill={p("#BDEFF0")} stroke={ink} strokeWidth="4" strokeLinejoin="round" />
        <path d="M266 -116L300 -116Q332 -114 356 -82L266 -82Z" fill={p("#BDEFF0")} stroke={ink} strokeWidth="4" strokeLinejoin="round" />
        <path d="M60 -70H374" stroke={p("#FFFFFF")} strokeWidth="4" strokeLinecap="round" opacity=".35" />
        <path d="M260 -80V-14" stroke={ink} strokeWidth="3" />
        <rect x="274" y="-66" width="18" height="5" rx="2" fill={ink} />
        <rect x="400" y="-38" width="18" height="12" rx="3" fill={p("#FFF2D8")} stroke={ink} strokeWidth="3" />
        <rect x="10" y="-38" width="18" height="12" rx="3" fill={p("#FFF2D8")} stroke={ink} strokeWidth="3" />
        {/* lamps are light sources, so they keep their colour at night */}
        <path d="M398 -62h14v10h-14z" fill="#FFF2D8" stroke={ink} strokeWidth="3" />
        <rect x="14" y="-62" width="10" height="10" fill="#F04438" stroke={ink} strokeWidth="3" />
        <path d="M70 -10A34 34 0 0 1 138 -10ZM284 -10A34 34 0 0 1 352 -10Z" fill={ink} />
        {[104, 318].map((cx) => (
          <g key={cx} className="wheel">
            <circle cx={cx} cy="-30" r="30" fill={p("#3A2B4C")} stroke={ink} strokeWidth="4" />
            <circle cx={cx} cy="-30" r="13" fill={p("#C9C2D1")} stroke={ink} strokeWidth="3" />
            <path d={`M${cx - 12} -30H${cx + 12}M${cx} -42V-18`} stroke={ink} strokeWidth="3" />
          </g>
        ))}
        {night && (
          <>
            <circle cx="406" cy="-57" r="16" fill="#FFF2B0" opacity=".55" />
            <circle cx="18" cy="-57" r="13" fill="#F04438" opacity=".5" />
          </>
        )}
      </g>
    </g>
  );
}

/* ---------------- Near sidewalk ---------------- */

/** Paving joints every ~0.8 m of depth, and seams that run toward the vanishing point. */
const TILE_ROWS: number[] = [];
for (let n = 1, inv = 1 / (WALK_TOP - HZ); ; n++) {
  const y = HZ + 1 / (inv - n * 0.00034);
  if (y > H || y < WALK_TOP) break;
  TILE_ROWS.push(y);
}
const TILE_SEAMS = Array.from({ length: 13 }, (_, i) => VPX + (i - 6) * 210 + 105);

const LAMP = { x: 300, base: 668, s: 1.3 };
const HYDRANT = { cx: 545, base: 800, s: 1.32 };
const BIN = { cx: 1112, base: 842, s: 1.32 };
const TREE = { cx: 1440, base: 724, s: 1.1 };

interface PropProps {
  p: Paint;
}

function LampPost({ x, base, p }: { x: number; base: number } & PropProps) {
  const ink = p(PLUM);
  const metal = p("#45355A");
  return (
    <g>
      <path className="cast" d={`M${x - 14} ${base}L${x + 14} ${base}L${x + 216} ${base + 168}L${x + 192} ${base + 172}Z`} fill={PLUM} opacity=".12" />
      <ellipse cx={x} cy={base} rx="40" ry="8" fill={PLUM} opacity=".25" />
      <path d={`M${x - 36} ${base}L${x + 36} ${base}L${x + 24} ${base - 46}L${x - 24} ${base - 46}Z`} fill={metal} stroke={ink} strokeWidth="4" strokeLinejoin="round" />
      <rect x={x - 13} y="-240" width="26" height={base - 46 + 240} fill={metal} stroke={ink} strokeWidth="4" />
      <rect x={x - 8} y="-240" width="5" height={base + 180} fill={p("#FFFFFF")} opacity=".16" />
      <rect x={x - 20} y={base - 70} width="40" height="14" rx="3" fill={p("#574670")} stroke={ink} strokeWidth="3.5" />
      <rect x={x + 13} y="296" width="112" height="7" fill={metal} stroke={ink} strokeWidth="3" />
      <rect x={x + 13} y="486" width="112" height="7" fill={metal} stroke={ink} strokeWidth="3" />
      <path d={`M${x + 20} 303H${x + 122}V486L${x + 71} 466L${x + 20} 486Z`} fill={p("#FFD84D")} stroke={ink} strokeWidth="4" strokeLinejoin="round" />
      <path d={`M${x + 98} 305H${x + 120}V482L${x + 98} 474Z`} fill={PLUM} opacity=".1" />
      <text x={x + 71} y="360" textAnchor="middle" fontFamily="Bungee, sans-serif" fontSize="30" fill={p("#F04438")} stroke={ink} strokeWidth="1.5">
        FREE
      </text>
      <text x={x + 71} y="392" textAnchor="middle" fontFamily="Bungee, sans-serif" fontSize="15" fill={ink}>
        NOTHING
      </text>
      <text x={x + 71} y="418" textAnchor="middle" fontFamily="DM Mono, monospace" fontSize="11" fill={ink}>
        EVERY DAY
      </text>
    </g>
  );
}

function Hydrant({ cx, base, p }: { cx: number; base: number } & PropProps) {
  const ink = p(PLUM);
  const red = p("#F04438");
  const yellow = p("#FFD84D");
  return (
    <g>
      <path className="cast" d={`M${cx - 34} ${base}L${cx + 34} ${base}L${cx + 80} ${base + 38}L${cx + 12} ${base + 40}Z`} fill={PLUM} opacity=".16" />
      <ellipse cx={cx} cy={base} rx="46" ry="9" fill={PLUM} opacity=".28" />
      <rect x={cx - 50} y={base - 96} width="22" height="26" rx="4" fill={red} stroke={ink} strokeWidth="4" />
      <rect x={cx + 28} y={base - 96} width="22" height="26" rx="4" fill={red} stroke={ink} strokeWidth="4" />
      <rect x={cx - 42} y={base - 16} width="84" height="16" rx="4" fill={p("#C9302A")} stroke={ink} strokeWidth="4" />
      <rect x={cx - 30} y={base - 132} width="60" height="118" fill={red} stroke={ink} strokeWidth="4" />
      <rect x={cx - 34} y={base - 118} width="68" height="14" fill={p("#FFF2D8")} stroke={ink} strokeWidth="3.5" />
      <rect x={cx - 12} y={base - 90} width="24" height="22" rx="4" fill={yellow} stroke={ink} strokeWidth="3.5" />
      <path d={`M${cx - 34} ${base - 130}Q${cx - 32} ${base - 176} ${cx} ${base - 178}Q${cx + 32} ${base - 176} ${cx + 34} ${base - 130}Z`} fill={yellow} stroke={ink} strokeWidth="4" />
      <rect x={cx - 9} y={base - 192} width="18" height="15" rx="2" fill={yellow} stroke={ink} strokeWidth="3.5" />
      <rect x={cx - 23} y={base - 102} width="7" height="84" fill={p("#FFFFFF")} opacity=".28" />
      <rect x={cx + 13} y={base - 102} width="13" height="86" fill={PLUM} opacity=".12" />
    </g>
  );
}

function Bin({ cx, base, p }: { cx: number; base: number } & PropProps) {
  const top = base - 238;
  const ink = p(PLUM);
  const lid = p("#7FCFA5");
  return (
    <g>
      <path className="cast" d={`M${cx - 66} ${base}L${cx + 66} ${base}L${cx + 128} ${base + 52}L${cx - 4} ${base + 54}Z`} fill={PLUM} opacity=".16" />
      <ellipse cx={cx} cy={base} rx="80" ry="12" fill={PLUM} opacity=".3" />
      <path d={`M${cx - 68} ${top + 10}L${cx + 68} ${top + 10}L${cx + 58} ${base}L${cx - 58} ${base}Z`} fill={p("#A9E8C5")} stroke={ink} strokeWidth="5" strokeLinejoin="round" />
      {[-34, 0, 34].map((dx) => (
        <path key={dx} d={`M${cx + dx} ${top + 24}L${cx + dx * 0.88} ${base - 12}`} stroke={ink} strokeWidth="2.5" opacity=".3" />
      ))}
      <path d={`M${cx + 30} ${top + 13}L${cx + 65} ${top + 13}L${cx + 56} ${base - 3}L${cx + 26} ${base - 3}Z`} fill={PLUM} opacity=".1" />
      <path d={`M${cx - 52} ${top + 22}L${cx - 45} ${base - 16}`} stroke={p("#FFFFFF")} strokeWidth="8" strokeLinecap="round" opacity=".4" />
      <rect x={cx - 50} y={base - 152} width="100" height="46" rx="5" fill={p("#FFF2D8")} stroke={ink} strokeWidth="3.5" />
      <text x={cx} y={base - 126} textAnchor="middle" fontFamily="Bungee, sans-serif" fontSize="17" fill={ink}>
        USEFUL
      </text>
      <text x={cx} y={base - 113} textAnchor="middle" fontFamily="DM Mono, monospace" fontSize="9.5" fill={ink}>
        THINGS ONLY
      </text>
      <rect x={cx - 76} y={top + 2} width="152" height="14" rx="5" fill={lid} stroke={ink} strokeWidth="4.5" />
      <path d={`M${cx - 72} ${top + 4}Q${cx} ${top - 44} ${cx + 72} ${top + 4}Z`} fill={lid} stroke={ink} strokeWidth="4.5" strokeLinejoin="round" />
      <rect x={cx - 16} y={top - 26} width="32" height="10" rx="4" fill={p("#5DBB8C")} stroke={ink} strokeWidth="3" />
    </g>
  );
}

const CANOPY: [number, number, number][] = [
  [-240, 10, 100],
  [-120, -60, 120],
  [40, -70, 140],
  [200, -20, 130],
  [-190, 120, 100],
  [-90, 60, 130],
  [40, 40, 140],
  [170, 100, 130],
  [250, 200, 110],
];

function StreetTree({ cx, base, p }: { cx: number; base: number } & PropProps) {
  const ink = p(PLUM);
  const gFar = base - 26;
  const gNear = base + 14;
  const grate = (inset: number) =>
    pts([
      [toVP(cx - 120 + inset, gNear, gFar + inset * 0.3), gFar + inset * 0.3],
      [toVP(cx + 120 - inset, gNear, gFar + inset * 0.3), gFar + inset * 0.3],
      [cx + 120 - inset, gNear - inset * 0.3],
      [cx - 120 + inset, gNear - inset * 0.3],
    ]);
  const b = base;
  const trunk = [
    `M${cx - 34} ${b}C${cx - 22} ${b - 20} ${cx - 22} ${b - 60} ${cx - 20} ${b - 120}`,
    `L${cx - 18} ${b - 420}C${cx - 40} ${b - 470} ${cx - 90} ${b - 520} ${cx - 150} ${b - 600}`,
    `L${cx - 128} ${b - 614}C${cx - 70} ${b - 540} ${cx - 30} ${b - 500} ${cx - 8} ${b - 470}`,
    `L${cx - 6} ${b - 760}L${cx + 16} ${b - 760}L${cx + 16} ${b - 480}`,
    `C${cx + 40} ${b - 520} ${cx + 80} ${b - 580} ${cx + 120} ${b - 660}L${cx + 140} ${b - 648}`,
    `C${cx + 100} ${b - 570} ${cx + 50} ${b - 500} ${cx + 20} ${b - 430}`,
    `L${cx + 20} ${b - 120}C${cx + 22} ${b - 60} ${cx + 24} ${b - 20} ${cx + 38} ${b}Z`,
  ].join("");

  return (
    <g>
      <ellipse className="cast" cx={cx + 170} cy={b + 130} rx="230" ry="34" fill={PLUM} opacity=".1" />
      <path className="cast" d={`M${cx - 26} ${b}L${cx + 26} ${b}L${cx + 150} ${b + 112}L${cx + 104} ${b + 116}Z`} fill={PLUM} opacity=".14" />

      <polygon points={grate(0)} fill={p("#6B5444")} stroke={ink} strokeWidth="4" strokeLinejoin="round" />
      <polygon points={grate(22)} fill="none" stroke={p("#45355A")} strokeWidth="5" strokeLinejoin="round" />
      <polygon points={grate(44)} fill={p("#5A4536")} stroke={p("#45355A")} strokeWidth="3" strokeLinejoin="round" />
      <ellipse cx={cx + 2} cy={b} rx="44" ry="9" fill={PLUM} opacity=".3" />

      <path d={trunk} fill={p("#9D6A58")} stroke={ink} strokeWidth="5" strokeLinejoin="round" />
      <path d={`M${cx - 12} ${b - 30}C${cx - 14} ${b - 140} ${cx - 10} ${b - 300} ${cx - 10} ${b - 420}`} fill="none" stroke={p("#C08A70")} strokeWidth="6" strokeLinecap="round" opacity=".7" />
      <path d={`M${cx + 6} ${b - 80}c4 -30 -2 -50 2 -80M${cx + 4} ${b - 260}c3 -24 -3 -40 1 -66M${cx - 2} ${b - 380}c2 -16 -2 -28 0 -40`} fill="none" stroke={p("#7C5040")} strokeWidth="3" strokeLinecap="round" />

      {CANOPY.map(([dx, dy, r], i) => (
        <circle key={`o${i}`} cx={cx + dx} cy={dy} r={r} fill="none" stroke={ink} strokeWidth="10" />
      ))}
      {CANOPY.map(([dx, dy, r], i) => (
        <circle key={`d${i}`} cx={cx + dx} cy={dy} r={r} fill={p("#E58BB5")} />
      ))}
      {CANOPY.map(([dx, dy, r], i) => (
        <circle key={`m${i}`} cx={cx + dx - 14} cy={dy - 16} r={r - 16} fill={p("#F3A4C7")} />
      ))}
      {CANOPY.map(([dx, dy, r], i) => (
        <circle key={`h${i}`} cx={cx + dx - r * 0.38} cy={dy - r * 0.42} r={r * 0.26} fill={p("#FAD0E2")} />
      ))}
    </g>
  );
}

/** Petals drift down at a near-constant speed (they hit terminal velocity fast), sway, land, then fade. */
const PETALS = [
  { x: 1250, y: 215, dx: -150, dy: 560, dur: 11, delay: 0 },
  { x: 1340, y: 190, dx: -210, dy: 520, dur: 13, delay: 3.5 },
  { x: 1430, y: 205, dx: -120, dy: 640, dur: 12, delay: 6 },
  { x: 1520, y: 225, dx: -190, dy: 590, dur: 14, delay: 1.8 },
  { x: 1290, y: 230, dx: -90, dy: 470, dur: 10, delay: 8 },
  { x: 1580, y: 300, dx: -230, dy: 520, dur: 15, delay: 4.6 },
];

const FALLEN_PETALS: [number, number, number][] = [
  [640, 852, 30],
  [702, 878, -20],
  [905, 846, 55],
  [968, 884, -40],
  [610, 812, 10],
  [1260, 745, 20],
  [1312, 768, -15],
  [1380, 800, 40],
  [1515, 760, -30],
  [1570, 790, 10],
  [1240, 870, 70],
  [1460, 856, -50],
];

/* ---------------- Night lighting ---------------- */

/** Canopy circles in canvas space, to keep lit windows from shining through trees. */
const OCCLUDERS: [number, number, number][] = [
  ...FAR_TREES.flatMap((x) => FAR_TREE_LUMPS.map(([dx, dy, r]): [number, number, number] => [x + dx, FAR_TREE_BASE + dy, r + 4])),
  ...CANOPY.map(([dx, dy, r]): [number, number, number] => [
    TREE.cx + (dx) * TREE.s,
    TREE.base + (dy - TREE.base) * TREE.s,
    (r + 6) * TREE.s,
  ]),
];
const isOccluded = (x: number, y: number) =>
  OCCLUDERS.some(([cx, cy, r]) => (x - cx) ** 2 + (y - cy) ** 2 < r * r) ||
  // the lamp post itself, and its banner
  (Math.abs(x - LAMP.x) < 24 && y < LAMP.base) ||
  (x > LAMP.x - 30 && x < LAMP.x + 170 && y > 180 && y < 440);

/** Light sources on the far side and in the sky, drawn over the night grade. */
function BackgroundLights() {
  return (
    <g className="night-lights">
      {/* moon */}
      <circle cx="120" cy="78" r="80" fill="#FFF6D6" opacity=".12" />
      <circle cx="120" cy="78" r="56" fill="#FFF6D6" opacity=".18" />
      <circle cx="120" cy="78" r="38" fill="#FFF6D6" stroke={PLUM} strokeWidth="3" />
      <circle cx="108" cy="68" r="8" fill="#EADFC2" />
      <circle cx="132" cy="92" r="6" fill="#EADFC2" />
      <circle cx="134" cy="64" r="4" fill="#EADFC2" />
      {STARS.map(([x, y, r], i) => (
        <circle key={i} className="star" cx={x} cy={y} r={r} fill="#FFF6D6" style={{ "--d": `${(i * 0.37) % 3}s` } as CSSProperties} />
      ))}

      {/* windows and shopfronts */}
      {FACADES.map((f) => {
        const g = facadeGeometry(f);
        return (
          <g key={f.x}>
            {g.windows
              .filter((w) => w.lit && !isOccluded(w.x + 15, w.y + 23))
              .map((w, i) => (
                <g key={i}>
                  <rect x={w.x - 6} y={w.y - 6} width="42" height="58" fill="#FFD978" opacity=".18" />
                  <rect x={w.x + 1} y={w.y + 1} width="28" height="44" fill="#FFE29A" />
                  {w.curtain && <rect x={w.x + 2} y={w.y + 2} width="11" height="42" fill="#F2B866" />}
                  <path d={`M${w.x} ${w.y + 23}h30`} stroke={PLUM} strokeWidth="1.5" opacity=".6" />
                </g>
              ))}
            <rect x={g.shop.x - 4} y={g.shop.y - 4} width={g.shop.w + 8} height={g.shop.h + 8} fill="#FFD978" opacity=".2" />
            <rect x={g.shop.x + 1} y={g.shop.y + 1} width={g.shop.w - 2} height={g.shop.h - 2} fill="#FFE6A8" opacity=".9" />
            <path d={`M${g.shop.x + g.shop.w / 2} ${g.shop.y}v${g.shop.h}`} stroke={PLUM} strokeWidth="2" opacity=".55" />
            <rect x={g.doorX + 6} y={FAR_BASE - 58} width="20" height="24" fill="#FFE29A" />
          </g>
        );
      })}

      {/* far street lamps: bulb, halo, a faint cone and a pool on the far sidewalk */}
      {FAR_LAMPS.map((x) => {
        const b = FAR_LAMP_BASE;
        return (
          <g key={x}>
            <path d={`M${x + 14} ${b - 156}L${x + 24} ${b - 156}L${x + 64} ${b + 2}L${x - 26} ${b + 2}Z`} fill="url(#beam)" />
            <ellipse cx={x + 19} cy={b + 3} rx="52" ry="6" fill="#FFE29A" opacity=".35" />
            <circle cx={x + 19} cy={b - 158} r="16" fill="#FFE29A" opacity=".35" />
            <circle cx={x + 19} cy={b - 157} r="5" fill="#FFF6D6" />
          </g>
        );
      })}

    </g>
  );
}

/** The near lamp's head is above the frame; we see its cone and the pool it throws on the pavement. */
function NearLampLight() {
  const lampTop = LAMP.base + (-240 - LAMP.base) * LAMP.s;
  return (
    <g className="night-lights">
      <path d={`M${LAMP.x - 30} ${lampTop}L${LAMP.x + 40} ${lampTop}L${LAMP.x + 300} ${LAMP.base + 70}L${LAMP.x - 260} ${LAMP.base + 70}Z`} fill="url(#beam)" opacity=".7" />
      <ellipse cx={LAMP.x + 20} cy={LAMP.base + 62} rx="270" ry="58" fill="url(#pool)" />
    </g>
  );
}

export function StreetScene({ night = false }: { night?: boolean }) {
  const p = night ? nightPaint : dayPaint;
  return (
    <svg
      className={`street${night ? " is-night" : ""}`}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          {night ? (
            <>
              {/* pre-compensated: these become deep plum after the night grade */}
              <stop offset="0" stopColor="#36305A" />
              <stop offset=".72" stopColor="#5E4E8E" />
              <stop offset="1" stopColor="#937BBF" />
            </>
          ) : (
            <>
              <stop offset="0" stopColor="#4FCBD6" />
              <stop offset=".72" stopColor="#A8EBE6" />
              <stop offset="1" stopColor="#D4F5EE" />
            </>
          )}
        </linearGradient>
        <linearGradient id="road" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#968AA6" />
          <stop offset="1" stopColor="#6A5B7C" />
        </linearGradient>
        <linearGradient id="walk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#EBBB86" />
          <stop offset="1" stopColor="#F6CD98" />
        </linearGradient>
        <linearGradient id="cloud" x1="0" y1="0" x2="0" y2="1">
          <stop offset=".1" stopColor="#FFF8EA" />
          <stop offset="1" stopColor="#F0DDBC" />
        </linearGradient>
        <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE29A" stopOpacity=".32" />
          <stop offset="1" stopColor="#FFE29A" stopOpacity=".04" />
        </linearGradient>
        <linearGradient id="headbeam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFF2B0" stopOpacity=".55" />
          <stop offset="1" stopColor="#FFF2B0" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="pool">
          <stop offset="0" stopColor="#FFE29A" stopOpacity=".45" />
          <stop offset="1" stopColor="#FFE29A" stopOpacity="0" />
        </radialGradient>
        <pattern id="brick" width="24" height="12" patternUnits="userSpaceOnUse">
          <path d="M0 .75h24M0 6.75h24M6 .75v6M18 6.75v6" stroke={PLUM} strokeOpacity=".13" strokeWidth="1.5" fill="none" />
        </pattern>
      </defs>

      {/* Sky */}
      <rect width={W} height={ROAD_TOP} fill="url(#sky)" />
      {!night && (
        <g>
          <circle cx="120" cy="78" r="92" fill="#FFF6C2" opacity=".35" />
          <circle cx="120" cy="78" r="64" fill="#FFF0A0" opacity=".45" />
          <circle cx="120" cy="78" r="42" fill="#FFD84D" stroke={PLUM} strokeWidth="3.5" />
        </g>
      )}
      <Cloud x={200} y={150} s={0.9} />
      <Cloud x={690} y={96} s={0.75} />
      <Cloud x={1120} y={140} s={0.6} slow />
      <Cloud x={1360} y={72} s={0.8} slow />

      {/* Far side of the street */}
      {FACADES.map((f) => (
        <Building key={f.x} f={f} />
      ))}
      <rect x="-10" y={FAR_BASE} width={W + 20} height={FAR_CURB - FAR_BASE} fill="#E9DDC8" stroke={PLUM} strokeWidth="2.5" />
      <rect y={FAR_BASE + 1} width={W} height="4" fill={PLUM} opacity=".16" />
      <rect x="-10" y={FAR_CURB} width={W + 20} height={ROAD_TOP - FAR_CURB} fill="#CBBBA2" stroke={PLUM} strokeWidth="2" />
      {FAR_LAMPS.map((x) => (
        <FarLamp key={x} x={x} />
      ))}
      {FAR_TREES.map((x) => (
        <FarTree key={x} x={x} />
      ))}
      {/* atmospheric haze pushes the far side back */}
      <rect width={W} height={ROAD_TOP} fill="#C9F1EE" opacity={night ? 0.04 : 0.14} />

      {/* Road */}
      <rect y={ROAD_TOP} width={W} height={NEAR_CURB - ROAD_TOP} fill="url(#road)" />
      {CROSSWALK.map((p, i) => (
        <polygon key={i} points={p} fill="#FFF2D8" opacity=".9" />
      ))}
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={-40 + i * 220} y={LANE_Y - 3} width="120" height="6" fill="#FFD84D" stroke={PLUM} strokeWidth="1.2" />
      ))}
      <ellipse cx="1190" cy="566" rx="46" ry="11" fill="#5D4F6E" stroke={PLUM} strokeWidth="2.5" />
      <ellipse cx="1190" cy="566" rx="32" ry="7" fill="none" stroke={PLUM} strokeWidth="1.5" opacity=".45" />
      <rect y={NEAR_CURB - 7} width={W} height="7" fill={PLUM} opacity=".16" />

      {/* Near curb + sidewalk */}
      <rect x="-10" y={NEAR_CURB} width={W + 20} height={WALK_TOP - NEAR_CURB} fill="#ECE2D0" stroke={PLUM} strokeWidth="3" />
      <rect y={WALK_TOP} width={W} height={H - WALK_TOP} fill="url(#walk)" />
      <g stroke={PLUM} strokeWidth="2.5" opacity=".14">
        {TILE_ROWS.map((y) => (
          <path key={y} d={`M0 ${y.toFixed(1)}H${W}`} />
        ))}
        {TILE_SEAMS.map((x) => (
          <path key={x} d={`M${toVP(x, H, WALK_TOP).toFixed(1)} ${WALK_TOP}L${x} ${H}`} />
        ))}
      </g>
      <path d="M612 742l26 14 -8 18 30 16 -6 22" fill="none" stroke={PLUM} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" opacity=".28" />
      {FALLEN_PETALS.map(([x, y, r]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="7" ry="2.6" fill="#F9C6DC" stroke={PLUM} strokeWidth="1.2" transform={`rotate(${r} ${x} ${y})`} />
      ))}

      {/*
        Night: grade everything drawn so far, then put the far-side light sources on top.
        Everything below this point is nearer than those lights, so it is painted with the
        graded colours directly (p) instead of sitting under the multiply layer.
      */}
      {night && (
        <>
          <rect width={W} height={H} fill={NIGHT_TINT} opacity={NIGHT_ALPHA} style={{ mixBlendMode: "multiply" }} />
          <BackgroundLights />
        </>
      )}

      {/* Traffic: in front of the far side, behind everything on the near sidewalk (and the machine). */}
      <Car y={FAR_LANE_Y} dir={-1} dur={14} delay={8} color="#C8B8FF" night={night} />
      <Car y={NEAR_LANE_Y} dir={1} dur={17} delay={3} color="#A9E8C5" night={night} />

      {night && <NearLampLight />}

      {/* Near props, back to front */}
      <g transform={around(LAMP.x, LAMP.base, LAMP.s)}>
        <LampPost x={LAMP.x} base={LAMP.base} p={p} />
      </g>
      <g transform={around(TREE.cx, TREE.base, TREE.s)}>
        <StreetTree cx={TREE.cx} base={TREE.base} p={p} />
      </g>
      <g transform={around(HYDRANT.cx, HYDRANT.base, HYDRANT.s)}>
        <Hydrant cx={HYDRANT.cx} base={HYDRANT.base} p={p} />
      </g>
      <g transform={around(BIN.cx, BIN.base, BIN.s)}>
        <Bin cx={BIN.cx} base={BIN.base} p={p} />
      </g>
      {PETALS.map((petal, i) => (
        <ellipse
          key={i}
          className="petal"
          cx={petal.x}
          cy={petal.y}
          rx="7"
          ry="4"
          fill={p("#F9C6DC")}
          stroke={p(PLUM)}
          strokeWidth="1.5"
          style={{ "--dx": `${petal.dx}px`, "--dy": `${petal.dy}px`, "--dur": `${petal.dur}s`, "--delay": `${petal.delay}s` } as CSSProperties}
        />
      ))}
    </svg>
  );
}
