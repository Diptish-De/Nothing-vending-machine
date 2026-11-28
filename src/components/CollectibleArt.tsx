import type { ReactNode } from "react";
import type { Collectible, Shape } from "../data/collectibles";

const INK = "#30203D";
const CREAM = "#FFF2D8";

const outline = {
  stroke: INK,
  strokeWidth: 7,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/** One drawing per shape; `color` is the body fill and `accent` the detail colour. */
const SHAPES: Record<Shape, (item: Collectible) => ReactNode> = {
  blob: ({ color }) => (
    <>
      <path d="M57 126c-10-17-4-45 8-67 10-19 27-26 45-16 16 9 35 35 34 63-1 30-23 47-49 46-17-1-30-10-38-26Z" fill={color} />
      <circle cx="84" cy="96" r="4" fill={INK} />
      <circle cx="116" cy="91" r="4" fill={INK} />
      <path d="M88 116c9 6 17 6 25-1" fill="none" />
    </>
  ),
  rock: ({ color }) => (
    <>
      <path d="m45 128 13-54 41-34 43 23 19 62-23 28H68Z" fill={color} />
      <circle cx="82" cy="103" r="4" fill={INK} />
      <circle cx="119" cy="100" r="4" fill={INK} />
      <path d="M87 121h27" fill="none" />
    </>
  ),
  duck: ({ color, accent }) => (
    <>
      <path d="M53 125c3-33 20-52 46-50l4-31 31 4-11 31c20 10 27 28 21 52-23 20-68 22-91-6Z" fill={color} />
      <path d="m121 81 39 13-37 13" fill={accent} />
      <circle cx="110" cy="69" r="5" fill={INK} />
      <path d="M71 117c12 8 22 9 34 0" fill="none" />
    </>
  ),
  can: ({ color, accent }) => (
    <>
      <path d="M62 49h77l-6 105H68Z" fill={color} />
      <ellipse cx="100" cy="50" rx="38" ry="10" fill={accent} />
      <path d="M77 91h46v35H77z" fill={CREAM} />
      <path d="M89 108c7-9 14-9 22 0" fill="none" />
    </>
  ),
  clock: ({ color, accent }) => (
    <>
      <circle cx="100" cy="103" r="55" fill={color} />
      <path d="m70 49-17-20M130 49l17-20M67 153l-12 17M133 153l12 17M100 103V66M100 103l26 17" fill="none" />
      <circle cx="100" cy="103" r="6" fill={accent} />
    </>
  ),
  trophy: ({ color, accent }) => (
    <>
      <path d="M72 45h57v42c0 30-12 41-29 41S72 116 72 87Z" fill={color} />
      <path d="M71 59H42c0 31 13 42 34 43M129 59h29c0 31-13 42-34 43M100 128v22M73 157h54" fill="none" />
      <path d="m100 62 7 14 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2Z" fill={accent} />
    </>
  ),
  tie: ({ color, accent }) => (
    <>
      <path d="M62 44h76l-14 37-24 15-24-15Z" fill={CREAM} />
      <path d="m92 81-17 55 25 23 25-23-17-55Z" fill={color} />
      <path d="M85 62h30l-8 21H93Z" fill={accent} />
    </>
  ),
  stick: ({ color }) => (
    <>
      <path d="M58 151c31-36 49-77 75-111" fill="none" stroke={color} strokeWidth="22" />
      <path d="m102 81-17-24M120 58l25-3M76 122l-20-7" fill="none" />
      <circle cx="111" cy="76" r="4" fill={INK} />
      <circle cx="123" cy="84" r="4" fill={INK} />
    </>
  ),
  sock: ({ color, accent }) => (
    <>
      <path d="M72 38h58v70c0 28-20 50-50 50H53c-18 0-22-24-5-32l27-12Z" fill={color} />
      <path d="M73 60h56M75 114c15 2 27 9 32 20" fill="none" stroke={accent} />
    </>
  ),
  cloud: ({ color }) => (
    <>
      <path d="M52 137c-25-13-16-50 11-53 7-30 48-39 65-13 33-1 39 47 12 60-19 10-68 15-88 6Z" fill={color} />
      <circle cx="85" cy="108" r="4" fill={INK} />
      <circle cx="116" cy="105" r="4" fill={INK} />
      <path d="M90 122c8 5 15 5 22-1" fill="none" />
    </>
  ),
  key: ({ color, accent }) => (
    <>
      <circle cx="75" cy="80" r="31" fill={color} />
      <circle cx="75" cy="80" r="11" fill={CREAM} />
      <path d="m98 101 50 50M126 129l15-15M140 142l14-14" fill="none" stroke={accent} strokeWidth="16" />
    </>
  ),
  cone: ({ color, accent }) => (
    <>
      <path d="m96 39 43 111H54Z" fill={color} />
      <path d="M75 101h43M64 131h66" fill="none" stroke={accent} />
      <path d="M42 151h116v16H42z" fill={accent} />
    </>
  ),
};

interface CollectibleArtProps {
  item: Collectible;
  className?: string;
  /** Render a flat, nameless silhouette (for undiscovered items). */
  silhouette?: boolean;
  /** Hide from assistive tech when the surrounding UI already names the item. */
  decorative?: boolean;
}

export function CollectibleArt({ item, className = "", silhouette = false, decorative = false }: CollectibleArtProps) {
  const a11y = silhouette || decorative ? { "aria-hidden": true } : { role: "img", "aria-label": `${item.name} illustration` };

  return (
    <svg className={`collectible-art${silhouette ? " is-silhouette" : ""} ${className}`} viewBox="0 0 200 200" {...a11y}>
      <circle className="art-halo" cx="100" cy="100" r="84" fill={item.color} opacity=".22" />
      <path className="art-ground" d="M32 159c26 12 111 15 139-1" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" opacity=".18" />
      <g {...outline}>{SHAPES[item.shape](item)}</g>
      <path className="art-sparkle" d="m34 53 4 9 10 2-8 7 2 10-8-5-9 5 2-10-7-7 10-2Z" fill={item.accent} stroke={INK} strokeWidth="3" />
    </svg>
  );
}
