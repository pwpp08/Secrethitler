// Card, placard and envelope artwork for Shadow Chancellor.
// Flat, two/three-tone "screen-printed" look: white card stock, muted inks,
// worn print edges and dotted rules. All illustrations are original.
import type { ReactNode } from 'react';
import type { Policy, Role, Team } from '../engine/types.ts';
import { OrderEmblem, RepublicEmblem, ShadowEmblem, TeamEmblem } from './emblems.tsx';

export const C = {
  paper: '#fbf7ef',
  paper2: '#efe6d6',
  ink: '#2f2b28',
  inkSoft: '#5c544d',
  blue: '#6a95c3',
  blueLight: '#c4daee',
  blueMid: '#93b6da',
  blueDark: '#2d4c6f',
  blueInk: '#1d3350',
  red: '#c45b55',
  redLight: '#f0cdc9',
  redMid: '#dd8f88',
  redDark: '#7c2f2c',
  redInk: '#3f1716',
  clay: '#a96b55',
  clayLight: '#ecd5c8',
  clayDark: '#6e4031',
  kraft: '#c9a37a',
  kraftDark: '#9b7652',
};

export const FONT = {
  display: '"Germania One", "Jost", serif',
  label: '"Jost", "Futura", sans-serif',
  black: '"UnifrakturMaguntia", "Germania One", serif',
};

export const teamInk = {
  republic: { main: C.blue, light: C.blueLight, mid: C.blueMid, dark: C.blueDark, ink: C.blueInk },
  order: { main: C.red, light: C.redLight, mid: C.redMid, dark: C.redDark, ink: C.redInk },
};

/** Rough text-width estimate so long labels can be squeezed to fit. */
function fit(text: string, fontSize: number, factor: number, max: number) {
  const est = text.length * fontSize * factor;
  return est > max ? { textLength: max, lengthAdjust: 'spacingAndGlyphs' as const } : {};
}

/** Shared filters: worn print edges. Rendered per card (ids are identical, so duplicates are harmless). */
function Defs({ seed = 3 }: { seed?: number }) {
  return (
    <defs>
      <filter id={`wear-${seed}`} x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse">
        <feTurbulence type="fractalNoise" baseFrequency="0.22" numOctaves="2" seed={seed} result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 14 -3.9" />
        <feComponentTransfer>
          <feFuncA type="discrete" tableValues="0 1 1 1 1 1 1 1 1 1" />
        </feComponentTransfer>
      </filter>
      <mask id={`wear-mask-${seed}`} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="140">
        <rect width="100" height="140" fill="#fff" filter={`url(#wear-${seed})`} />
      </mask>
      <clipPath id="card-clip">
        <rect width="100" height="140" rx="5" />
      </clipPath>
    </defs>
  );
}

function CardSvg({ children, className, title, seed = 3 }: { children: ReactNode; className?: string; title?: string; seed?: number }) {
  return (
    <svg viewBox="0 0 100 140" className={`card-svg ${className ?? ''}`} role="img" aria-label={title}>
      <Defs seed={seed} />
      <g clipPath="url(#card-clip)">{children}</g>
    </svg>
  );
}

/** A thick printed frame (band between outer and inner rounded rects), with worn specks. */
function Frame({ color, outer = 3, inner = 9, seed = 3, r = 4 }: { color: string; outer?: number; inner?: number; seed?: number; r?: number }) {
  const o = outer;
  const i = inner;
  const d = `M${o + r} ${o} H${100 - o - r} Q${100 - o} ${o} ${100 - o} ${o + r} V${140 - o - r} Q${100 - o} ${140 - o} ${100 - o - r} ${140 - o} H${o + r} Q${o} ${140 - o} ${o} ${140 - o - r} V${o + r} Q${o} ${o} ${o + r} ${o}Z M${i} ${i} V${140 - i} H${100 - i} V${i}Z`;
  return <path d={d} fill={color} fillRule="evenodd" mask={`url(#wear-mask-${seed})`} />;
}

function DottedRule({ x1, x2, y, color, gap = 2.2, w = 1 }: { x1: number; x2: number; y: number; color: string; gap?: number; w?: number }) {
  return <line x1={x1} x2={x2} y1={y} y2={y} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={`0.01 ${gap}`} />;
}

/** Small diamond ornaments in the four inner corners. */
function CornerDiamonds({ color, inset = 13 }: { color: string; inset?: number }) {
  const pts = [
    [inset, inset],
    [100 - inset, inset],
    [inset, 140 - inset],
    [100 - inset, 140 - inset],
  ];
  return (
    <g fill={color}>
      {pts.map(([x, y], i) => (
        <path key={i} d={`M${x} ${y - 2.6} L${x + 2.6} ${y} L${x} ${y + 2.6} L${x - 2.6} ${y}Z`} />
      ))}
    </g>
  );
}

/** A ribbon banner with folded tails, used for titles. */
function Ribbon({ x, y, w, h, color, tail }: { x: number; y: number; w: number; h: number; color: string; tail: string }) {
  const t = h * 0.9;
  return (
    <g>
      <path d={`M${x - t} ${y + 2} H${x + 2} V${y + h + 2} H${x - t} L${x - t + h * 0.45} ${y + 2 + h / 2} Z`} fill={tail} />
      <path d={`M${x + w + t} ${y + 2} H${x + w - 2} V${y + h + 2} H${x + w + t} L${x + w + t - h * 0.45} ${y + 2 + h / 2} Z`} fill={tail} />
      <rect x={x} y={y} width={w} height={h} fill={color} />
    </g>
  );
}

/** A scalloped wax-seal rosette. */
function Rosette({ cx, cy, r, color }: { cx: number; cy: number; r: number; color: string }) {
  const n = 22;
  return (
    <g fill={color}>
      <circle cx={cx} cy={cy} r={r} />
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        return <circle key={i} cx={cx + r * Math.cos(a)} cy={cy + r * Math.sin(a)} r={r * 0.16} />;
      })}
    </g>
  );
}

// ---------------------------------------------------------------------------
// Decrees (policy cards)
// ---------------------------------------------------------------------------

export function PolicyCard({ policy, className }: { policy: Policy; label?: string; decree?: string; className?: string }) {
  const team: Team = policy === 'R' ? 'republic' : 'order';
  const k = teamInk[team];
  const title = policy === 'R' ? 'REPUBLIC' : 'IRON ORDER';
  const motto = policy === 'R' ? 'BY THE WILL OF THE PEOPLE' : 'BY ORDER OF THE STATE';
  const seed = policy === 'R' ? 2 : 5;
  return (
    <CardSvg className={className} title={`${title} decree`} seed={seed}>
      <rect width="100" height="140" fill={C.paper} />
      <Frame color={k.main} seed={seed} />
      <rect x="12" y="12" width="76" height="116" fill="none" stroke={k.main} strokeWidth="0.6" />
      <CornerDiamonds color={k.main} inset={16} />
      {/* seal with ribbon tails */}
      <path d="M41 52 L36 74 L41 70.5 L44 75 L47 56 Z M59 52 L64 74 L59 70.5 L56 75 L53 56 Z" fill={k.dark} />
      <Rosette cx={50} cy={44} r={17} color={k.main} />
      <circle cx="50" cy="44" r="14.5" fill="none" stroke={C.paper} strokeWidth="0.9" strokeDasharray="0.01 1.9" strokeLinecap="round" />
      <g transform="translate(38 32)" color={C.paper}>
        {policy === 'R' ? <RepublicEmblem size={24} accent={k.main} /> : <OrderEmblem size={24} accent={k.main} />}
      </g>
      <Ribbon x={20} y={80} w={60} h={13} color={k.main} tail={k.dark} />
      <text x="50" y="90.5" textAnchor="middle" fill={C.paper} style={{ font: `11px ${FONT.display}`, letterSpacing: 0.6 }} {...fit(title, 11, 0.62, 54)}>
        {title}
      </text>
      <text x="50" y="104" textAnchor="middle" fill={k.dark} style={{ font: `700 7.5px ${FONT.label}`, letterSpacing: 3 }}>
        DECREE
      </text>
      <DottedRule x1={22} x2={78} y={108} color={k.main} />
      <text x="50" y="114" textAnchor="middle" fill={k.main} style={{ font: `600 3.9px ${FONT.label}`, letterSpacing: 0.9 }}>
        {motto}
      </text>
      {/* signature */}
      <path d="M30 123 c3 -5 5 -5 6 -1 s3 3 5 -2 s4 -3 4 1 s3 2 6 -2 c2 -2 4 -1 3 2" fill="none" stroke={k.dark} strokeWidth="0.8" strokeLinecap="round" />
      <path d="M28 125.5 H72" stroke={k.main} strokeWidth="0.6" />
      <text x="72" y="124" textAnchor="end" fill={k.dark} style={{ font: `7px ${FONT.black}` }}>
        §
      </text>
    </CardSvg>
  );
}

export function CardBack({ className }: { className?: string }) {
  const lattice: string[] = [];
  for (let y = -6; y < 150; y += 10) for (let x = (y / 10) % 2 ? 5 : 0; x < 110; x += 10) lattice.push(`M${x} ${y - 3} L${x + 3} ${y} L${x} ${y + 3} L${x - 3} ${y}Z`);
  return (
    <CardSvg className={className} seed={7}>
      <rect width="100" height="140" fill={C.clay} />
      <path d={lattice.join(' ')} fill={C.clayDark} opacity="0.45" />
      <rect x="6" y="6" width="88" height="128" rx="3" fill="none" stroke={C.paper} strokeWidth="1.3" />
      <rect x="9" y="9" width="82" height="122" rx="2" fill="none" stroke={C.paper} strokeWidth="1" strokeDasharray="0.01 2.4" strokeLinecap="round" />
      <CornerDiamonds color={C.paper} inset={15} />
      <ellipse cx="50" cy="70" rx="24" ry="32" fill={C.paper} mask="url(#wear-mask-7)" />
      <ellipse cx="50" cy="70" rx="20" ry="28" fill="none" stroke={C.clay} strokeWidth="0.9" strokeDasharray="0.01 2.2" strokeLinecap="round" />
      <text x="50" y="80" textAnchor="middle" fill={C.clay} style={{ font: `28px ${FONT.black}` }}>
        §
      </text>
      <text x="50" y="92" textAnchor="middle" fill={C.clayDark} style={{ font: `700 4px ${FONT.label}`, letterSpacing: 1.4 }}>
        CLASSIFIED
      </text>
    </CardSvg>
  );
}

// ---------------------------------------------------------------------------
// Secret role portraits (original flat-colour illustrations)
// ---------------------------------------------------------------------------

function Rays({ cx, cy, color, opacity, n = 14 }: { cx: number; cy: number; color: string; opacity: number; n?: number }) {
  return (
    <g opacity={opacity} fill={color}>
      {Array.from({ length: n }, (_, i) => {
        const a0 = (i / n) * Math.PI * 2;
        const a1 = a0 + Math.PI / (n * 1.6);
        return <path key={i} d={`M${cx} ${cy} L${cx + 160 * Math.cos(a0)} ${cy + 160 * Math.sin(a0)} L${cx + 160 * Math.cos(a1)} ${cy + 160 * Math.sin(a1)}Z`} />;
      })}
    </g>
  );
}

function RepublicanPortrait() {
  const k = teamInk.republic;
  return (
    <g>
      <rect width="100" height="140" fill={C.blueLight} />
      <Rays cx={50} cy={78} color={C.paper} opacity={0.35} />
      {/* parliament behind him */}
      <g transform="translate(10 30)" color={C.paper} opacity="0.75">
        <RepublicEmblem size={80} accent={C.blueLight} />
      </g>
      {/* jacket */}
      <path d="M4 140 C6 114 24 102 50 100 C76 102 94 114 96 140 Z" fill={k.dark} />
      <path d="M50 100 C76 102 94 114 96 140 H60 Z" fill={k.ink} opacity="0.35" />
      <path d="M50 101 L39 140 H61 Z" fill={C.paper} />
      <path d="M47.6 104 H52.4 L54 127 L50 133 L46 127 Z" fill={k.main} />
      <path d="M47 110 L53 108 M46.8 116 L53.4 114 M46.6 122 L53.6 120" stroke={C.paper} strokeWidth="0.9" />
      <path d="M36 104 L50 101 L42 129 L32 112 Z M64 104 L50 101 L58 129 L68 112 Z" fill={k.ink} />
      <path d="M70 116 l4 -4 l3 4 l3 -4 l2 4 z" fill={C.paper} />
      <circle cx="40.5" cy="134" r="1" fill={C.paper} opacity="0.6" />
      {/* neck + head */}
      <rect x="43" y="85" width="14" height="19" fill={k.mid} />
      <path d="M43 94 Q50 101 57 94 V104 H43Z" fill={k.main} />
      <ellipse cx="34.5" cy="73" rx="3.6" ry="5.2" fill={k.mid} />
      <path d="M34 70.5 q1.6 2.5 0 5" stroke={k.main} strokeWidth="0.9" fill="none" />
      <ellipse cx="65.5" cy="73" rx="3.6" ry="5.2" fill={k.main} />
      <path d="M35 64 C35 50 42 46 50 46 C58 46 65 50 65 64 L65 80 C65 90 58 97 50 97 C42 97 35 90 35 80 Z" fill={k.mid} />
      <path d="M50 46 C58 46 65 50 65 64 L65 80 C65 90 58 97 50 97 Z" fill={k.main} opacity="0.5" />
      <rect x="35.5" y="58" width="2.5" height="11" fill={k.ink} />
      <rect x="62" y="58" width="2.5" height="11" fill={k.ink} />
      {/* bowler hat */}
      <ellipse cx="50" cy="56" rx="24.5" ry="4.8" fill={k.ink} />
      <path d="M35 56 C35 38 42 32 50 32 C58 32 65 38 65 56 Z" fill={k.ink} />
      <rect x="35" y="49.5" width="30" height="4" fill={k.dark} />
      <path d="M40 46 C40 40 44 36 48 35" stroke={C.paper} strokeWidth="1.4" fill="none" opacity="0.3" strokeLinecap="round" />
      {/* face */}
      <path d="M39 66.5 Q43 64.5 47 66 M53 66 Q57 64.5 61 66.5" stroke={k.ink} strokeWidth="1.7" strokeLinecap="round" fill="none" />
      <ellipse cx="44" cy="71" rx="2.2" ry="1.6" fill={C.paper} />
      <ellipse cx="56" cy="71" rx="2.2" ry="1.6" fill={C.paper} />
      <circle cx="44.4" cy="71" r="1.2" fill={k.ink} />
      <circle cx="56.4" cy="71" r="1.2" fill={k.ink} />
      <path d="M50 69 L47 81 Q49.5 83 52.5 81" fill="none" stroke={k.dark} strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M41.5 85.5 C45 82.5 55 82.5 58.5 85.5 C55 87.5 45 87.5 41.5 85.5 Z" fill={k.ink} />
      <path d="M46 90 Q50 91.5 54 90" stroke={k.dark} strokeWidth="1" fill="none" strokeLinecap="round" />
      {/* the free press under his arm */}
      <g transform="rotate(-12 78 124)">
        <rect x="64" y="110" width="30" height="26" fill={C.paper} />
        <text x="79" y="116" textAnchor="middle" fill={k.dark} style={{ font: `4.6px ${FONT.black}` }}>
          The Citizen
        </text>
        <path d="M66 117.5 H92" stroke={k.dark} strokeWidth="0.5" />
        <rect x="66" y="119" width="11" height="9" fill={k.mid} />
        <path d="M79 120 H92 M79 122.5 H92 M79 125 H90 M79 127.5 H92 M66 131 H92 M66 133.5 H88" stroke={k.mid} strokeWidth="1" />
      </g>
    </g>
  );
}

function OrderPortrait() {
  const k = teamInk.order;
  const banner = (x: number) => (
    <g>
      <rect x={x} y="0" width="20" height="104" fill={k.main} />
      <path d={`M${x} 104 L${x + 10} 96 L${x + 20} 104 V112 L${x + 10} 104 L${x} 112 Z`} fill={k.main} />
      <rect x={x + 2} y="0" width="1" height="100" fill={C.paper} opacity="0.5" />
      <rect x={x + 17} y="0" width="1" height="100" fill={C.paper} opacity="0.5" />
      <g transform={`translate(${x + 2} 40)`} color={C.paper}>
        <OrderEmblem size={16} accent={k.main} />
      </g>
    </g>
  );
  return (
    <g>
      <rect width="100" height="140" fill={C.redLight} />
      <Rays cx={50} cy={74} color={C.paper} opacity={0.4} />
      {banner(4)}
      {banner(76)}
      {/* greatcoat */}
      <path d="M2 140 C4 112 24 100 50 98 C76 100 96 112 98 140 Z" fill={k.dark} />
      <path d="M50 98 C76 100 96 112 98 140 H62 Z" fill={k.ink} opacity="0.35" />
      <path d="M12 113 L30 104 L34 111 L16 120 Z M88 113 L70 104 L66 111 L84 120 Z" fill={k.ink} />
      <path d="M14 116 L31 107.5 M86 116 L69 107.5" stroke={k.mid} strokeWidth="0.8" />
      {/* cross strap */}
      <path d="M65 102 L71 105 L37 140 L29 140 Z" fill={k.ink} />
      <rect x="49" y="118" width="5" height="5" fill="none" stroke={k.mid} strokeWidth="0.9" transform="rotate(-45 51.5 120.5)" />
      {/* high collar with tabs */}
      <path d="M35 92 L50 110 L65 92 L67 104 L50 122 L33 104 Z" fill={k.ink} />
      <path d="M37 96 L44 104 L38 105 Z M63 96 L56 104 L62 105 Z" fill={k.main} />
      {[116, 126, 136].map((y) => (
        <g key={y}>
          <circle cx="43" cy={y} r="1.5" fill={k.mid} />
          <circle cx="57" cy={y} r="1.5" fill={k.mid} />
        </g>
      ))}
      {/* armband */}
      <path d="M7 124 L24 117 L27.5 126 L10.5 133 Z" fill={k.main} />
      <g transform="translate(12.5 119.5) rotate(-22)" color={C.paper}>
        <OrderEmblem size={9} accent={k.main} />
      </g>
      {/* neck + head (square jaw) */}
      <rect x="43" y="84" width="14" height="14" fill={k.mid} />
      <ellipse cx="34" cy="71" rx="3.6" ry="5.2" fill={k.mid} />
      <path d="M33.6 68.5 q1.6 2.5 0 5" stroke={k.main} strokeWidth="0.9" fill="none" />
      <ellipse cx="66" cy="71" rx="3.6" ry="5.2" fill={k.main} />
      <path d="M35 58 C35 46 42 40 50 40 C58 40 65 46 65 58 L65 80 L58 92 H42 L35 80 Z" fill={k.mid} />
      <path d="M50 40 C58 40 65 46 65 58 L65 80 L58 92 H50 Z" fill={k.main} opacity="0.5" />
      <path d="M38 84 L42 92 H58 L62 84 Q50 89 38 84 Z" fill={k.main} opacity="0.55" />
      {/* slicked hair */}
      <path d="M34 62 C32 44 42 35 52 35 C62 35 68 44 66 60 C64 52 60 47 54 46 L44 49 C40 51 36 56 34 62 Z" fill={k.ink} />
      <path d="M40 46 C45 40 53 38 60 41 M43 49 C48 44 55 43 61 46" stroke={k.mid} strokeWidth="0.8" fill="none" opacity="0.7" />
      {/* stern brows, eyes, monocle */}
      <path d="M38.5 62.5 L47 65.5 M53 65.5 L61.5 62.5" stroke={k.ink} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M41 69 Q44 67.5 47 69 Q44 70.5 41 69 Z" fill={C.paper} />
      <circle cx="44" cy="69" r="1.1" fill={k.ink} />
      <path d="M53 69 Q56 67.5 59 69 Q56 70.5 53 69 Z" fill={C.paper} />
      <circle cx="56" cy="69" r="1.1" fill={k.ink} />
      <circle cx="56" cy="69" r="5.2" fill={C.paper} opacity="0.3" stroke={k.ink} strokeWidth="1.3" />
      <path d="M61 70 C66 78 64 90 60 102" fill="none" stroke={k.ink} strokeWidth="0.7" strokeDasharray="1.2 0.8" />
      <path d="M50 68 L47.5 80 Q49.5 81.5 52 80" fill="none" stroke={k.dark} strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M44 86 H56" stroke={k.ink} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M45 83.5 Q50 82 55 83.5" stroke={k.dark} strokeWidth="0.8" fill="none" />
    </g>
  );
}

function ShadowPortrait() {
  const heads = [2, 13, 24, 35, 46, 57, 68, 79, 90];
  return (
    <g>
      <rect width="100" height="140" fill={C.red} />
      <rect y="96" width="100" height="44" fill={C.redDark} />
      {/* searchlights */}
      <path d="M-6 140 L30 0 H48 Z M106 140 L70 0 H52 Z" fill={C.paper} opacity="0.16" />
      <Rays cx={50} cy={60} color={C.redMid} opacity={0.45} n={18} />
      {/* the figure */}
      <g transform="translate(19 34) scale(0.62)" color={C.ink}>
        <ShadowEmblem size={100} accent={C.paper} />
      </g>
      {/* podium with radio microphones */}
      <path d="M42 98 V88 M58 98 V88" stroke={C.ink} strokeWidth="1.4" />
      {[42, 58].map((x) => (
        <g key={x}>
          <rect x={x - 3.5} y="80" width="7" height="9" rx="3.5" fill={C.ink} />
          <path d={`M${x - 2.2} 83 h4.4 M${x - 2.2} 85.5 h4.4`} stroke={C.redMid} strokeWidth="0.7" />
        </g>
      ))}
      <path d="M27 97 H73 L69 134 H31 Z" fill={C.ink} />
      <rect x="25" y="95" width="50" height="4" fill="#1d1a18" />
      <path d="M33 104 H67 M34 129 H66" stroke={C.redMid} strokeWidth="0.8" strokeDasharray="0.01 2.2" strokeLinecap="round" />
      <path d="M50 109 l2.4 5 5.5.7 -4 3.8 1 5.4 -4.9 -2.6 -4.9 2.6 1 -5.4 -4 -3.8 5.5 -.7z" fill={C.redMid} />
      {/* the crowd */}
      {heads.map((x, i) => (
        <g key={x} fill={C.redInk}>
          <circle cx={x + 4} cy={i % 2 ? 128 : 130} r="5" />
          <path d={`M${x - 3} 140 C${x - 2} 133 ${x + 1} 132 ${x + 4} 132 C${x + 7} 132 ${x + 10} 133 ${x + 11} 140 Z`} />
          {i % 3 === 1 && <path d={`M${x + 8} 134 L${x + 11} 116 L${x + 14} 116.5 L${x + 11.5} 135 Z`} />}
          {i % 3 === 1 && <circle cx={x + 12.5} cy="115" r="2.6" />}
        </g>
      ))}
    </g>
  );
}

export function RoleCard({ role, name, className }: { role: Role; header?: string; name?: string; className?: string }) {
  const title = role === 'republican' ? 'REPUBLICAN' : role === 'order' ? 'IRON ORDER' : 'THE SHADOW';
  const titleColor = role === 'republican' ? C.blueDark : role === 'order' ? C.redDark : C.paper;
  const plate = role === 'republican' ? C.paper : role === 'order' ? C.paper : C.redDark;
  return (
    <CardSvg className={className} title={`Secret role: ${name ?? title}`} seed={4}>
      {role === 'republican' ? <RepublicanPortrait /> : role === 'order' ? <OrderPortrait /> : <ShadowPortrait />}
      {/* title plate */}
      <path d="M8 6 H92 V30 H8 Z" fill={plate} opacity={role === 'shadow' ? 0.9 : 0.85} />
      <text x="50" y="13.5" textAnchor="middle" fill={titleColor} style={{ font: `700 5.4px ${FONT.label}`, letterSpacing: 1.8 }}>
        SECRET ROLE
      </text>
      <text x="50" y="27" textAnchor="middle" fill={titleColor} style={{ font: `14px ${FONT.display}` }} {...fit(title, 14, 0.62, 80)}>
        {title}
      </text>
      <path d="M14 16 H34 M66 16 H86" stroke={titleColor} strokeWidth="0.6" />
      <rect x="2" y="2" width="96" height="136" rx="4" fill="none" stroke={C.paper} strokeWidth="2.5" mask="url(#wear-mask-4)" />
    </CardSvg>
  );
}

export function MembershipCard({ team, className }: { team: Team; header?: string; name?: string; className?: string }) {
  const k = teamInk[team];
  const name = team === 'republic' ? 'REPUBLIC' : 'IRON ORDER';
  return (
    <CardSvg className={className} title={`Party membership: ${name}`} seed={6}>
      <rect width="100" height="140" fill={C.paper} />
      <rect x="5" y="5" width="90" height="130" rx="3" fill="none" stroke={k.main} strokeWidth="1.2" />
      <rect x="7.5" y="7.5" width="85" height="125" rx="2" fill="none" stroke={k.main} strokeWidth="0.5" />
      <text x="50" y="18" textAnchor="middle" fill={k.dark} style={{ font: `700 6.2px ${FONT.label}`, letterSpacing: 1.6 }}>
        PARTY MEMBERSHIP
      </text>
      <DottedRule x1={18} x2={82} y={22.5} color={k.dark} />
      {/* medallion with guilloche rings */}
      {Array.from({ length: 36 }, (_, i) => {
        const a = (i / 36) * Math.PI * 2;
        return <circle key={i} cx={50 + 36 * Math.cos(a)} cy={62 + 36 * Math.sin(a)} r="0.9" fill={k.main} />;
      })}
      <circle cx="50" cy="62" r="33" fill={k.main} mask="url(#wear-mask-6)" />
      <circle cx="50" cy="62" r="29.5" fill="none" stroke={C.paper} strokeWidth="0.7" />
      <circle cx="50" cy="62" r="27.5" fill="none" stroke={C.paper} strokeWidth="1" strokeDasharray="0.01 2.2" strokeLinecap="round" />
      <g transform="translate(29 41)" color={C.paper}>
        <TeamEmblem team={team} size={42} accent={k.main} />
      </g>
      <Ribbon x={18} y={100} w={64} h={15} color={k.main} tail={k.dark} />
      <text x="50" y="111.5" textAnchor="middle" fill={C.paper} style={{ font: `12px ${FONT.display}` }} {...fit(name, 12, 0.62, 58)}>
        {name}
      </text>
      <text x="50" y="126" textAnchor="middle" fill={k.dark} style={{ font: `600 4.2px ${FONT.label}`, letterSpacing: 1.4 }}>
        MEMBER Nº {team === 'republic' ? '1932-R' : '1932-O'}
      </text>
    </CardSvg>
  );
}

// ---------------------------------------------------------------------------
// Ballots
// ---------------------------------------------------------------------------

export function BallotCard({ ja, className }: { ja: boolean; className?: string }) {
  const bg = ja ? C.paper : C.clay;
  const fg = ja ? C.clay : C.paper;
  return (
    <CardSvg className={className} title={ja ? 'Ja! (yes)' : 'Nein! (no)'} seed={ja ? 8 : 9}>
      <rect width="100" height="140" fill={bg} />
      {ja ? (
        <Frame color={C.clay} outer={4} inner={10} seed={8} />
      ) : (
        <rect x="8" y="8" width="84" height="124" rx="2" fill="none" stroke={C.paper} strokeWidth="1.6" mask="url(#wear-mask-9)" />
      )}
      <rect x={ja ? 13 : 12} y={ja ? 13 : 12} width={ja ? 74 : 76} height={ja ? 114 : 116} fill="none" stroke={fg} strokeWidth="0.6" />
      <CornerDiamonds color={fg} inset={18} />
      <text x="50" y="30" textAnchor="middle" fill={fg} style={{ font: `700 4.6px ${FONT.label}`, letterSpacing: 2.4 }}>
        BALLOT · 1932
      </text>
      <DottedRule x1={30} x2={70} y={34} color={fg} />
      <text x="50" y="84" textAnchor="middle" fill={fg} style={{ font: `${ja ? 44 : 33}px ${FONT.black}` }}>
        {ja ? 'Ja!' : 'Nein!'}
      </text>
      <text x="50" y="102" textAnchor="middle" fill={fg} style={{ font: `700 7px ${FONT.label}`, letterSpacing: 3 }}>
        {ja ? '( YES )' : '( NO )'}
      </text>
      <DottedRule x1={30} x2={70} y={110} color={fg} />
    </CardSvg>
  );
}

// ---------------------------------------------------------------------------
// Placards, envelope, medallion
// ---------------------------------------------------------------------------

function Star({ x, y, r, fill }: { x: number; y: number; r: number; fill: string }) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    return `${(x + rr * Math.cos(a)).toFixed(2)},${(y + rr * Math.sin(a)).toFixed(2)}`;
  });
  return <polygon points={pts.join(' ')} fill={fill} />;
}

export function Placard({ kind, label, className }: { kind: 'president' | 'chancellor'; label?: string; className?: string }) {
  const L = (label ?? kind).toUpperCase();
  const pres = kind === 'president';
  const fill = pres ? C.clay : C.paper;
  const fg = pres ? C.paper : C.clay;
  return (
    <svg viewBox="0 0 200 56" className={`placard ${className ?? ''}`} role="img" aria-label={L}>
      <path d="M12 2 H188 L198 12 V44 L188 54 H12 L2 44 V12 Z" fill={fill} stroke={C.clay} strokeWidth="3" />
      <path d="M15 8 H185 L192 15 V41 L185 48 H15 L8 41 V15 Z" fill="none" stroke={fg} strokeWidth="1.2" strokeDasharray={pres ? '0.01 4' : undefined} strokeLinecap="round" />
      <Star x={24} y={28} r={6} fill={fg} />
      <Star x={176} y={28} r={6} fill={fg} />
      <text x="100" y="38" textAnchor="middle" fill={fg} style={{ font: pres ? `28px ${FONT.black}` : `700 21px ${FONT.label}`, letterSpacing: pres ? 1 : 5 }} {...fit(L, pres ? 28 : 21, pres ? 0.5 : 0.75, 130)}>
        {pres ? 'President' : L}
      </text>
    </svg>
  );
}

export function Envelope({ open, label, className }: { open: boolean; label?: string; className?: string }) {
  const L = (label ?? 'Top secret').toUpperCase();
  return (
    <svg viewBox="0 0 200 140" className={`envelope ${open ? 'is-open' : ''} ${className ?? ''}`} role="img" aria-label={L}>
      <rect x="4" y="10" width="192" height="126" rx="4" fill={C.kraft} />
      <path d="M4 136 L100 72 L196 136" fill="none" stroke={C.kraftDark} strokeWidth="1.5" />
      <path d="M12 128 H60 M12 122 H44" stroke={C.kraftDark} strokeWidth="1.2" strokeDasharray="0.01 3" strokeLinecap="round" />
      <g className="envelope-flap">
        <path d="M4 12 L100 78 L196 12 Z" fill={C.kraftDark} />
        <path d="M100 70 C82 60 78 46 92 42 C106 38 110 56 100 70" fill="none" stroke={C.paper} strokeWidth="1" opacity="0.6" />
        <circle cx="100" cy="70" r="10" fill={C.red} />
        <circle cx="100" cy="70" r="6.5" fill="none" stroke={C.redDark} strokeWidth="1.2" />
        <path d="M100 66 l1 2.1 2.3.3 -1.7 1.6.4 2.3 -2 -1.1 -2 1.1.4 -2.3 -1.7 -1.6 2.3 -.3z" fill={C.redDark} />
      </g>
      <g transform="rotate(-8 100 108)">
        <rect x="38" y="94" width="124" height="28" fill="none" stroke={C.red} strokeWidth="2.5" />
        <rect x="42" y="98" width="116" height="20" fill="none" stroke={C.red} strokeWidth="0.8" />
        <text x="100" y="114" textAnchor="middle" fill={C.red} style={{ font: `700 14px ${FONT.label}`, letterSpacing: 3 }} {...fit(L, 14, 0.75, 108)}>
          {L}
        </text>
      </g>
    </svg>
  );
}

/** Small round seat token with a player's initials. */
export function Medallion({ name, size = 40, dead }: { name: string; size?: number; dead?: boolean }) {
  const initials = name
    .split(/\s+/)
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden className="medallion">
      <circle cx="20" cy="20" r="19.5" fill={dead ? '#9c938a' : C.clay} />
      <circle cx="20" cy="20" r="17" fill={dead ? '#9c938a' : C.ink} />
      <circle cx="20" cy="20" r="14.5" fill="none" stroke={C.paper} strokeWidth="0.9" strokeDasharray="0.01 2.2" strokeLinecap="round" />
      <text x="20" y="25.5" textAnchor="middle" fill={C.paper} style={{ font: `14px ${FONT.display}` }}>
        {initials}
      </text>
    </svg>
  );
}

export { ShadowEmblem };
