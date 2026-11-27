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

/** Shared filters: worn print edges and paper grain. Rendered once per card (ids are identical, so duplicates are harmless). */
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
      <pattern id="dots-light" width="4" height="4" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="0.55" fill="#fff" opacity="0.6" />
      </pattern>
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

function DottedRule({ x1, x2, y, color, gap = 2.2 }: { x1: number; x2: number; y: number; color: string; gap?: number }) {
  return <line x1={x1} x2={x2} y1={y} y2={y} stroke={color} strokeWidth="1" strokeLinecap="round" strokeDasharray={`0.01 ${gap}`} />;
}

// ---------------------------------------------------------------------------
// Decrees (policy cards)
// ---------------------------------------------------------------------------

export function PolicyCard({ policy, className }: { policy: Policy; label?: string; decree?: string; className?: string }) {
  const team: Team = policy === 'R' ? 'republic' : 'order';
  const k = teamInk[team];
  const title = policy === 'R' ? 'REPUBLIC' : 'IRON ORDER';
  const seed = policy === 'R' ? 2 : 5;
  return (
    <CardSvg className={className} title={`${title} decree`} seed={seed}>
      <rect width="100" height="140" fill={C.paper} />
      <Frame color={k.main} seed={seed} />
      {/* wax-seal medallion */}
      <circle cx="50" cy="40" r="20" fill={k.main} />
      <circle cx="50" cy="40" r="16.5" fill="none" stroke={C.paper} strokeWidth="1" strokeDasharray="0.01 2.1" strokeLinecap="round" />
      <g transform="translate(37 27)" color={C.paper}>
        {policy === 'R' ? <RepublicEmblem size={26} /> : <OrderEmblem size={26} accent={k.dark} />}
      </g>
      <text x="50" y="80" textAnchor="middle" fill={k.main} style={{ font: `16px ${FONT.display}` }} {...fit(title, 16, 0.62, 72)}>
        {title}
      </text>
      <DottedRule x1={18} x2={82} y={86} color={k.main} />
      <text x="50" y="96" textAnchor="middle" fill={k.dark} style={{ font: `700 7.5px ${FONT.label}`, letterSpacing: 2.6 }}>
        DECREE
      </text>
      <path d={`M24 118 H76`} stroke={k.main} strokeWidth="0.8" />
      <text x="50" y="124" textAnchor="middle" fill={k.main} style={{ font: `600 4px ${FONT.label}`, letterSpacing: 0.8 }} textLength={50} lengthAdjust="spacingAndGlyphs">
        SEALED · SIGNED · ENACTED
      </text>
      <text x="26" y="116" fill={k.dark} style={{ font: `8px ${FONT.black}` }}>
        §
      </text>
    </CardSvg>
  );
}

export function CardBack({ className }: { className?: string }) {
  return (
    <CardSvg className={className} seed={7}>
      <rect width="100" height="140" fill={C.clay} />
      <rect x="8" y="8" width="84" height="124" rx="3" fill="none" stroke={C.paper} strokeWidth="1.4" strokeDasharray="0.01 2.6" strokeLinecap="round" />
      <rect x="22" y="36" width="56" height="68" rx="2" fill={C.paper} mask="url(#wear-mask-7)" />
      <text x="50" y="74" textAnchor="middle" fill={C.clay} style={{ font: `26px ${FONT.black}` }}>
        §
      </text>
      <DottedRule x1={30} x2={70} y={84} color={C.clay} />
    </CardSvg>
  );
}

// ---------------------------------------------------------------------------
// Secret role portraits (original flat-colour illustrations)
// ---------------------------------------------------------------------------

function RepublicanPortrait() {
  const k = teamInk.republic;
  return (
    <g>
      {/* jacket */}
      <path d="M6 140 C8 116 26 104 50 102 C74 104 92 116 94 140 Z" fill={k.dark} />
      <path d="M50 102 L38 140 H62 Z" fill={C.paper} />
      <path d="M50 104 L44 140 H56 Z" fill={k.ink} />
      <path d="M30 108 L50 102 L40 128 Z M70 108 L50 102 L60 128 Z" fill={k.ink} opacity="0.55" />
      {/* neck + head */}
      <rect x="43" y="86" width="14" height="18" fill={k.mid} />
      <path d="M43 98 Q50 104 57 98 V104 H43Z" fill={k.main} />
      <ellipse cx="34.5" cy="74" rx="3.5" ry="5" fill={k.mid} />
      <ellipse cx="65.5" cy="74" rx="3.5" ry="5" fill={k.main} />
      <path d="M35 66 C35 50 42 46 50 46 C58 46 65 50 65 66 L65 80 C65 90 58 96 50 96 C42 96 35 90 35 80 Z" fill={k.mid} />
      <path d="M50 46 C58 46 65 50 65 66 L65 80 C65 90 58 96 50 96 Z" fill={k.main} opacity="0.55" />
      {/* bowler hat */}
      <ellipse cx="50" cy="56" rx="24" ry="4.5" fill={k.ink} />
      <path d="M35 56 C35 38 42 32 50 32 C58 32 65 38 65 56 Z" fill={k.ink} />
      <rect x="35" y="50" width="30" height="3.5" fill={k.dark} />
      {/* face */}
      <path d="M39 67 L47 66 M53 66 L61 67" stroke={k.ink} strokeWidth="1.6" strokeLinecap="round" />
      <ellipse cx="44" cy="71" rx="1.8" ry="1.4" fill={k.ink} />
      <ellipse cx="56" cy="71" rx="1.8" ry="1.4" fill={k.ink} />
      <path d="M50 70 L47.5 81 H51.5" fill="none" stroke={k.dark} strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M42 86 C45 83 55 83 58 86 C55 87.5 45 87.5 42 86 Z" fill={k.ink} />
      {/* newspaper under the arm */}
      <g transform="rotate(-12 78 124)">
        <rect x="66" y="112" width="26" height="22" fill={C.paper} />
        <path d="M69 117 H89 M69 121 H85 M69 125 H89 M69 129 H83" stroke={k.mid} strokeWidth="1.2" />
      </g>
    </g>
  );
}

function OrderPortrait() {
  const k = teamInk.order;
  return (
    <g>
      {/* greatcoat with high collar */}
      <path d="M4 140 C6 114 26 102 50 100 C74 102 94 114 96 140 Z" fill={k.dark} />
      <path d="M34 92 L50 112 L66 92 L68 104 L50 124 L32 104 Z" fill={k.ink} />
      {[118, 128, 138].map((y) => (
        <circle key={y} cx="50" cy={y} r="1.6" fill={k.mid} />
      ))}
      {/* gear pin */}
      <g transform="translate(66 112)" color={k.mid}>
        <OrderEmblem size={12} accent={k.ink} />
      </g>
      {/* neck + head (square jaw) */}
      <rect x="43" y="84" width="14" height="14" fill={k.mid} />
      <ellipse cx="34" cy="72" rx="3.5" ry="5" fill={k.mid} />
      <ellipse cx="66" cy="72" rx="3.5" ry="5" fill={k.main} />
      <path d="M35 58 C35 46 42 40 50 40 C58 40 65 46 65 58 L65 80 L58 92 H42 L35 80 Z" fill={k.mid} />
      <path d="M50 40 C58 40 65 46 65 58 L65 80 L58 92 H50 Z" fill={k.main} opacity="0.5" />
      {/* slicked hair with side part */}
      <path d="M34 62 C32 44 42 36 52 36 C62 36 68 44 66 60 C64 52 60 48 54 47 L44 50 C40 52 36 56 34 62 Z" fill={k.ink} />
      {/* stern brows + eyes */}
      <path d="M39 63 L47 66 M53 66 L61 63" stroke={k.ink} strokeWidth="2" strokeLinecap="round" />
      <rect x="41.5" y="68.5" width="5" height="1.8" rx="0.9" fill={k.ink} />
      <rect x="53.5" y="68.5" width="5" height="1.8" rx="0.9" fill={k.ink} />
      {/* monocle */}
      <circle cx="56" cy="69.5" r="5" fill={C.paper} opacity="0.35" stroke={k.ink} strokeWidth="1.2" />
      <path d="M61 70 C66 78 64 90 60 100" fill="none" stroke={k.ink} strokeWidth="0.7" />
      <path d="M50 69 L47.5 80 H51.5" fill="none" stroke={k.dark} strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M44 86 H56" stroke={k.ink} strokeWidth="1.6" strokeLinecap="round" />
    </g>
  );
}

function ShadowPortrait() {
  return (
    <g>
      <path d="M4 140 C6 112 26 100 50 98 C74 100 94 112 96 140 Z" fill={C.ink} />
      {/* turned-up trench collar */}
      <path d="M30 104 L40 84 L50 100 L60 84 L70 104 L60 118 L50 106 L40 118 Z" fill="#1d1a18" />
      <g transform="translate(18 26) scale(0.64)" color={C.ink}>
        <ShadowEmblem size={100} accent={C.paper} />
      </g>
    </g>
  );
}

const roleBg: Record<Role, { bg: string; title: string; sub: string }> = {
  republican: { bg: C.blueLight, title: C.paper, sub: C.paper },
  order: { bg: C.redLight, title: C.paper, sub: C.paper },
  shadow: { bg: C.red, title: C.paper, sub: C.redLight },
};

export function RoleCard({ role, name, className }: { role: Role; header?: string; name?: string; className?: string }) {
  const b = roleBg[role];
  const title = role === 'republican' ? 'REPUBLICAN' : role === 'order' ? 'IRON ORDER' : 'THE SHADOW';
  const titleColor = role === 'republican' ? C.blueDark : role === 'order' ? C.redDark : C.paper;
  return (
    <CardSvg className={className} title={`Secret role: ${name ?? title}`} seed={4}>
      <rect width="100" height="140" fill={b.bg} />
      {/* sun rays behind the figure */}
      <g opacity={role === 'shadow' ? 0.3 : 0.45} fill={C.paper}>
        {Array.from({ length: 12 }, (_, i) => {
          const a0 = (i / 12) * Math.PI * 2;
          const a1 = a0 + Math.PI / 24;
          return <path key={i} d={`M50 82 L${50 + 120 * Math.cos(a0)} ${82 + 120 * Math.sin(a0)} L${50 + 120 * Math.cos(a1)} ${82 + 120 * Math.sin(a1)}Z`} />;
        })}
      </g>
      {role === 'republican' ? <RepublicanPortrait /> : role === 'order' ? <OrderPortrait /> : <ShadowPortrait />}
      <text x="50" y="13" textAnchor="middle" fill={titleColor} style={{ font: `700 5.6px ${FONT.label}`, letterSpacing: 1.8 }}>
        SECRET ROLE
      </text>
      <text x="50" y="29" textAnchor="middle" fill={titleColor} style={{ font: `15px ${FONT.display}` }} {...fit(title, 15, 0.62, 84)}>
        {title}
      </text>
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
      <text x="50" y="17" textAnchor="middle" fill={k.dark} style={{ font: `700 6.4px ${FONT.label}`, letterSpacing: 1.6 }}>
        PARTY MEMBERSHIP
      </text>
      <DottedRule x1={16} x2={84} y={22} color={k.dark} />
      <circle cx="50" cy="66" r="34" fill={k.main} mask="url(#wear-mask-6)" />
      <circle cx="50" cy="66" r="30" fill="none" stroke={C.paper} strokeWidth="1.2" strokeDasharray="0.01 2.4" strokeLinecap="round" />
      <g transform="translate(29 45)" color={C.paper}>
        <TeamEmblem team={team} size={42} accent={k.dark} />
      </g>
      <text x="50" y="122" textAnchor="middle" fill={k.main} style={{ font: `17px ${FONT.display}` }} {...fit(name, 17, 0.62, 76)}>
        {name}
      </text>
      <text x="50" y="131" textAnchor="middle" fill={k.dark} style={{ font: `600 4.4px ${FONT.label}`, letterSpacing: 1.4 }}>
        CARD Nº {team === 'republic' ? '1932-R' : '1932-O'}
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
      <text x="50" y="84" textAnchor="middle" fill={fg} style={{ font: `${ja ? 44 : 33}px ${FONT.black}` }}>
        {ja ? 'Ja!' : 'Nein!'}
      </text>
      <text x="50" y="102" textAnchor="middle" fill={fg} style={{ font: `700 7px ${FONT.label}`, letterSpacing: 3 }}>
        {ja ? '( YES )' : '( NO )'}
      </text>
    </CardSvg>
  );
}

// ---------------------------------------------------------------------------
// Placards, envelope, medallion
// ---------------------------------------------------------------------------

export function Placard({ kind, label, className }: { kind: 'president' | 'chancellor'; label?: string; className?: string }) {
  const L = (label ?? kind).toUpperCase();
  const pres = kind === 'president';
  const fill = pres ? C.clay : C.paper;
  const fg = pres ? C.paper : C.clay;
  return (
    <svg viewBox="0 0 200 56" className={`placard ${className ?? ''}`} role="img" aria-label={L}>
      <path d="M12 2 H188 L198 12 V44 L188 54 H12 L2 44 V12 Z" fill={fill} stroke={C.clay} strokeWidth="3" />
      <path d="M15 8 H185 L192 15 V41 L185 48 H15 L8 41 V15 Z" fill="none" stroke={fg} strokeWidth="1.2" strokeDasharray={pres ? '0.01 4' : undefined} strokeLinecap="round" />
      <text x="100" y="38" textAnchor="middle" fill={fg} style={{ font: pres ? `28px ${FONT.black}` : `700 22px ${FONT.label}`, letterSpacing: pres ? 1 : 5 }} {...fit(L, pres ? 28 : 22, pres ? 0.5 : 0.75, 150)}>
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
      <g className="envelope-flap">
        <path d="M4 12 L100 78 L196 12 Z" fill={C.kraftDark} />
        <circle cx="100" cy="70" r="9" fill={C.red} />
        <circle cx="100" cy="70" r="6" fill="none" stroke={C.redDark} strokeWidth="1.2" />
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
      <circle cx="20" cy="20" r="19" fill={dead ? '#9c938a' : C.ink} />
      <circle cx="20" cy="20" r="16" fill="none" stroke={C.paper} strokeWidth="0.9" strokeDasharray="0.01 2.2" strokeLinecap="round" />
      <text x="20" y="25.5" textAnchor="middle" fill={C.paper} style={{ font: `15px ${FONT.display}` }}>
        {initials}
      </text>
    </svg>
  );
}

export { ShadowEmblem };
