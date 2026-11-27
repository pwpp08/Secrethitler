// Card, placard and envelope artwork (original, art-deco poster style).
import type { ReactNode } from 'react';
import type { Policy, Role, Team } from '../engine/types.ts';
import { OrderEmblem, RepublicEmblem, RoleEmblem, ShadowEmblem, Sunburst, TeamEmblem } from './emblems.tsx';

export const C = {
  paper: '#f1e6cc',
  paper2: '#e2d0a8',
  ink: '#1c1a17',
  navy: '#1f3a5f',
  navyDeep: '#122640',
  navyLight: '#4a73a0',
  crimson: '#a3201d',
  crimsonDeep: '#5a0f0e',
  black: '#161514',
  brass: '#c49a45',
  brassLight: '#ecd08a',
  brassDark: '#7a5a22',
  kraft: '#c49c66',
  kraftDark: '#94703f',
  stamp: '#b3261e',
};

const DISPLAY = '"Limelight", "Bebas Neue", serif';
const LABEL = '"Bebas Neue", "Oswald", sans-serif';

/** Rough text-width estimate so long (e.g. Hungarian) labels can be squeezed to fit. */
function fit(text: string, fontSize: number, factor: number, max: number) {
  const est = text.length * fontSize * factor;
  return est > max ? { textLength: max, lengthAdjust: 'spacingAndGlyphs' as const } : {};
}

function DecoFrame({ color, inset = 4 }: { color: string; inset?: number }) {
  const i = inset;
  const w = 100 - i * 2;
  const h = 140 - i * 2;
  const corner = (x: number, y: number, sx: number, sy: number) => (
    <path
      d={`M${x} ${y + 12 * sy} V${y} H${x + 12 * sx} M${x + 3 * sx} ${y + 8 * sy} V${y + 3 * sy} H${x + 8 * sx}`}
      stroke={color}
      strokeWidth="1"
      fill="none"
    />
  );
  return (
    <g>
      <rect x={i} y={i} width={w} height={h} rx="3" fill="none" stroke={color} strokeWidth="1.3" />
      <rect x={i + 3} y={i + 3} width={w - 6} height={h - 6} rx="1.5" fill="none" stroke={color} strokeWidth="0.5" />
      {corner(i + 5, i + 5, 1, 1)}
      {corner(100 - i - 5, i + 5, -1, 1)}
      {corner(i + 5, 140 - i - 5, 1, -1)}
      {corner(100 - i - 5, 140 - i - 5, -1, -1)}
    </g>
  );
}

function CardSvg({ children, className, title }: { children: ReactNode; className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 100 140" className={`card-svg ${className ?? ''}`} role="img" aria-label={title}>
      <defs>
        <filter id="grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.16 0" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <clipPath id="card-clip">
          <rect width="100" height="140" rx="6" />
        </clipPath>
      </defs>
      <g clipPath="url(#card-clip)">{children}</g>
      <rect x="0" y="0" width="100" height="140" rx="6" fill="#000" filter="url(#grain)" opacity="0.55" pointerEvents="none" />
    </svg>
  );
}

export function PolicyCard({ policy, label, decree, className }: { policy: Policy; label: string; decree: string; className?: string }) {
  const rep = policy === 'R';
  const bg = rep ? C.navy : C.crimson;
  const deep = rep ? C.navyDeep : C.crimsonDeep;
  const L = label.toUpperCase();
  const D = decree.toUpperCase();
  return (
    <CardSvg className={className} title={`${label} ${decree}`}>
      <rect width="100" height="140" rx="6" fill={bg} />
      <Sunburst cx={50} cy={66} r={110} rays={28} color={deep} opacity={0.55} />
      <DecoFrame color={C.paper} />
      <rect x="14" y="14" width="72" height="16" fill={deep} stroke={C.paper} strokeWidth="0.6" />
      <text x="50" y="26.5" textAnchor="middle" fill={C.paper} style={{ font: `12px ${LABEL}`, letterSpacing: 1.6 }} {...fit(L, 12, 0.5, 66)}>
        {L}
      </text>
      <circle cx="50" cy="70" r="27" fill={C.paper} stroke={deep} strokeWidth="2" />
      <circle cx="50" cy="70" r="23.5" fill="none" stroke={bg} strokeWidth="0.8" />
      <g transform="translate(31 51)" color={bg}>
        {rep ? <RepublicEmblem size={38} /> : <OrderEmblem size={38} accent={C.ink} />}
      </g>
      <text x="50" y="121" textAnchor="middle" fill={C.paper} style={{ font: `13px ${DISPLAY}`, letterSpacing: 1 }} {...fit(D, 13, 0.92, 64)}>
        {D}
      </text>
      <path d="M26 106 H74 M30 109 H70" stroke={C.paper} strokeWidth="0.6" />
    </CardSvg>
  );
}

export function CardBack({ className }: { className?: string }) {
  const diamonds = [];
  for (let y = 0; y < 150; y += 12)
    for (let x = (y / 12) % 2 ? 6 : 0; x < 110; x += 12) diamonds.push(`M${x} ${y - 5} L${x + 5} ${y} L${x} ${y + 5} L${x - 5} ${y}Z`);
  return (
    <CardSvg className={className}>
      <rect width="100" height="140" rx="6" fill={C.kraftDark} />
      <path d={diamonds.join(' ')} fill={C.kraft} opacity="0.5" />
      <DecoFrame color={C.paper2} />
      <circle cx="50" cy="70" r="20" fill={C.kraftDark} stroke={C.paper2} strokeWidth="1.4" />
      <circle cx="50" cy="70" r="16" fill="none" stroke={C.paper2} strokeWidth="0.6" />
      <text x="50" y="77" textAnchor="middle" fill={C.paper2} style={{ font: `20px ${DISPLAY}` }}>
        §
      </text>
    </CardSvg>
  );
}

const roleColors: Record<Role, { bg: string; deep: string; fg: string; field: string }> = {
  republican: { bg: C.navy, deep: C.navyDeep, fg: C.paper, field: C.paper },
  order: { bg: C.crimson, deep: C.crimsonDeep, fg: C.paper, field: C.paper },
  shadow: { bg: C.black, deep: C.crimson, fg: C.paper, field: '#2a2624' },
};

export function RoleCard({ role, header, name, className }: { role: Role; header: string; name: string; className?: string }) {
  const c = roleColors[role];
  const H = header.toUpperCase();
  const N = name.toUpperCase();
  return (
    <CardSvg className={className} title={`${header}: ${name}`}>
      <rect width="100" height="140" rx="6" fill={c.bg} />
      <rect x="9" y="27" width="82" height="80" fill={c.field} />
      <svg x="9" y="27" width="82" height="80" viewBox="0 0 82 80">
        <Sunburst cx={41} cy={52} r={90} rays={30} color={role === 'shadow' ? C.crimson : c.bg} opacity={role === 'shadow' ? 0.5 : 0.22} />
      </svg>
      <rect x="9" y="27" width="82" height="80" fill="none" stroke={c.fg} strokeWidth="0.8" />
      <DecoFrame color={c.fg} />
      <text x="50" y="21" textAnchor="middle" fill={c.fg} style={{ font: `10px ${LABEL}`, letterSpacing: 2.2 }} {...fit(H, 10, 0.55, 70)}>
        {H}
      </text>
      <g transform="translate(20 38)" color={role === 'shadow' ? C.black : c.bg}>
        <RoleEmblem role={role} size={60} accent={role === 'shadow' ? C.paper : C.ink} />
      </g>
      <text x="50" y="126" textAnchor="middle" fill={c.fg} style={{ font: `13px ${DISPLAY}` }} {...fit(N, 13, 0.92, 62)}>
        {N}
      </text>
      <path d="M22 112 H78" stroke={c.fg} strokeWidth="0.6" />
    </CardSvg>
  );
}

export function MembershipCard({ team, header, name, className }: { team: Team; header: string; name: string; className?: string }) {
  const bg = team === 'republic' ? C.navy : C.crimson;
  const H = header.toUpperCase();
  const N = name.toUpperCase();
  return (
    <CardSvg className={className} title={`${header}: ${name}`}>
      <rect width="100" height="140" rx="6" fill={C.paper} />
      <DecoFrame color={bg} />
      <text x="50" y="24" textAnchor="middle" fill={bg} style={{ font: `10px ${LABEL}`, letterSpacing: 2.2 }} {...fit(H, 10, 0.55, 70)}>
        {H}
      </text>
      <circle cx="50" cy="68" r="30" fill={bg} />
      <circle cx="50" cy="68" r="26" fill="none" stroke={C.paper} strokeWidth="1" />
      <g transform="translate(30 48)" color={C.paper}>
        <TeamEmblem team={team} size={40} accent={C.ink} />
      </g>
      <rect x="14" y="108" width="72" height="20" fill={bg} />
      <text x="50" y="122.5" textAnchor="middle" fill={C.paper} style={{ font: `12px ${DISPLAY}` }} {...fit(N, 12, 0.92, 66)}>
        {N}
      </text>
    </CardSvg>
  );
}

export function BallotCard({ ja, className }: { ja: boolean; className?: string }) {
  const bg = ja ? C.paper : C.black;
  const fg = ja ? C.ink : C.paper;
  return (
    <CardSvg className={className} title={ja ? 'Ja!' : 'Nein!'}>
      <rect width="100" height="140" rx="6" fill={bg} />
      <Sunburst cx={50} cy={70} r={110} rays={32} color={ja ? C.paper2 : '#2a2725'} opacity={1} />
      <DecoFrame color={fg} />
      <text x="50" y={ja ? 84 : 81} textAnchor="middle" fill={fg} style={{ font: `${ja ? 38 : 27}px ${DISPLAY}` }}>
        {ja ? 'JA!' : 'NEIN!'}
      </text>
      <path d="M24 98 H76 M30 102 H70" stroke={fg} strokeWidth="0.8" />
      <path d="M24 44 H76 M30 40 H70" stroke={fg} strokeWidth="0.8" />
    </CardSvg>
  );
}

export function Placard({ kind, label, className }: { kind: 'president' | 'chancellor'; label: string; className?: string }) {
  const id = `brass-${kind}`;
  const L = label.toUpperCase();
  return (
    <svg viewBox="0 0 200 56" className={`placard ${className ?? ''}`} role="img" aria-label={label}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.brassLight} />
          <stop offset="0.45" stopColor={C.brass} />
          <stop offset="1" stopColor={C.brassDark} />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="196" height="52" rx="6" fill={`url(#${id})`} stroke={C.brassDark} strokeWidth="2" />
      <rect x="8" y="8" width="184" height="40" rx="3" fill="none" stroke={C.brassDark} strokeWidth="1" opacity="0.7" />
      <circle cx="18" cy="28" r="3" fill={C.brassDark} />
      <circle cx="182" cy="28" r="3" fill={C.brassDark} />
      <text x="100" y="39" textAnchor="middle" fill="#3d2a0b" style={{ font: `28px ${LABEL}`, letterSpacing: 4 }} {...fit(L, 28, 0.55, 150)}>
        {L}
      </text>
    </svg>
  );
}

export function Envelope({ open, label, className }: { open: boolean; label: string; className?: string }) {
  const L = label.toUpperCase();
  return (
    <svg viewBox="0 0 200 140" className={`envelope ${open ? 'is-open' : ''} ${className ?? ''}`} role="img" aria-label={label}>
      <defs>
        <filter id="env-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" seed="7" />
          <feColorMatrix type="matrix" values="0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 0 0.1  0 0 0 0.25 0" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
      </defs>
      <rect x="4" y="10" width="192" height="126" rx="4" fill={C.kraft} />
      <path d="M4 136 L100 72 L196 136" fill="none" stroke={C.kraftDark} strokeWidth="1.5" />
      <g className="envelope-flap">
        <path d="M4 12 L100 78 L196 12 Z" fill={C.kraftDark} stroke="#7d5d33" strokeWidth="1" />
        <circle cx="100" cy="70" r="9" fill={C.stamp} />
        <circle cx="100" cy="70" r="6" fill="none" stroke="#7d1611" strokeWidth="1.2" />
      </g>
      <g transform="rotate(-8 100 108)">
        <rect x="38" y="94" width="124" height="28" fill="none" stroke={C.stamp} strokeWidth="2.5" />
        <rect x="42" y="98" width="116" height="20" fill="none" stroke={C.stamp} strokeWidth="0.8" />
        <text x="100" y="114" textAnchor="middle" fill={C.stamp} style={{ font: `16px ${LABEL}`, letterSpacing: 3 }} {...fit(L, 16, 0.55, 108)}>
          {L}
        </text>
      </g>
      <rect x="4" y="10" width="192" height="126" rx="4" fill="#000" filter="url(#env-grain)" pointerEvents="none" />
    </svg>
  );
}

/** Small round seat medallion with a player's initials. */
export function Medallion({ name, size = 40, dead }: { name: string; size?: number; dead?: boolean }) {
  const initials = name
    .split(/\s+/)
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden className="medallion">
      <circle cx="20" cy="20" r="19" fill={dead ? '#3a3633' : C.ink} stroke={C.brass} strokeWidth="1.5" />
      <circle cx="20" cy="20" r="15.5" fill="none" stroke={C.brass} strokeWidth="0.6" />
      <text x="20" y="26" textAnchor="middle" fill={dead ? '#8b837b' : C.paper} style={{ font: `16px ${LABEL}`, letterSpacing: 1 }}>
        {initials}
      </text>
    </svg>
  );
}

export { ShadowEmblem };
