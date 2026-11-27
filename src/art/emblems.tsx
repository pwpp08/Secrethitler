// Original emblems and icons for Shadow Chancellor, drawn as SVG.
// All shapes use `currentColor` (plus an optional accent) so they can be
// recoloured by their context.

import type { Power, Role, Team } from '../engine/types.ts';

type P = { size?: number | string; className?: string; accent?: string; title?: string };

function gearPath(cx: number, cy: number, rOut: number, rIn: number, teeth: number): string {
  const step = (Math.PI * 2) / teeth;
  const pt = (r: number, a: number) => `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  const parts: string[] = [];
  for (let i = 0; i < teeth; i++) {
    const a = i * step - Math.PI / 2;
    parts.push(pt(rIn, a - step * 0.5), pt(rIn, a - step * 0.26), pt(rOut, a - step * 0.17), pt(rOut, a + step * 0.17), pt(rIn, a + step * 0.26));
  }
  return `M${parts.join('L')}Z`;
}

const GEAR = gearPath(50, 54, 44, 36, 14);

/** The Republic: a parliament facade with a star. */
export function RepublicEmblem({ size = 64, className, title }: P) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} role="img" aria-label={title}>
      <path fill="currentColor" d="M50 3 l3.1 6.3 6.9 1 -5 4.9 1.2 6.9 -6.2 -3.3 -6.2 3.3 1.2 -6.9 -5 -4.9 6.9 -1z" />
      <path fill="currentColor" d="M14 38 L50 22 L86 38 Z" />
      <rect fill="currentColor" x="14" y="40" width="72" height="6" />
      {[20, 34, 48, 62, 76].map((x) => (
        <g key={x} fill="currentColor">
          <rect x={x - 1} y="48" width="8" height="3" />
          <rect x={x} y="51" width="6" height="28" />
          <rect x={x - 1} y="79" width="8" height="3" />
        </g>
      ))}
      <rect fill="currentColor" x="10" y="84" width="80" height="5" />
      <rect fill="currentColor" x="5" y="91" width="90" height="5" />
    </svg>
  );
}

/** The Iron Order: a crowned gear. */
export function OrderEmblem({ size = 64, className, title, accent }: P) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} role="img" aria-label={title}>
      <path fill="currentColor" fillRule="evenodd" d={`${GEAR} M50 28 a26 26 0 1 0 0.01 0Z`} />
      <path
        fill={accent ?? 'currentColor'}
        d="M30 68 L28 40 L39 51 L50 34 L61 51 L72 40 L70 68 Z M30 71 h40 v6 h-40z"
      />
    </svg>
  );
}

/** The Shadow: a faceless figure in a fedora. */
export function ShadowEmblem({ size = 64, className, title, accent }: P) {
  const eye = accent ?? '#f3e9d2';
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} role="img" aria-label={title}>
      <path fill="currentColor" d="M12 100 C14 82 28 74 50 73 C72 74 86 82 88 100 Z" />
      <path fill="currentColor" d="M34 42 C33 60 40 70 50 70 C60 70 67 60 66 42 Z" />
      <path fill="currentColor" d="M27 40 C27 22 33 13 42 14 C46 16 54 16 58 14 C67 13 73 22 73 40 Z" />
      <ellipse fill="currentColor" cx="50" cy="40" rx="42" ry="7.5" />
      <rect fill={eye} opacity="0.35" x="27" y="32" width="46" height="4" />
      <path fill={eye} d="M38 53 q5 -3 9 0 q-5 2 -9 0z M53 53 q4 -3 9 0 q-4 2 -9 0z" />
      <path fill={eye} opacity="0.5" d="M44 74 L50 86 L56 74 Z" />
    </svg>
  );
}

export function TeamEmblem({ team, ...p }: P & { team: Team }) {
  return team === 'republic' ? <RepublicEmblem {...p} /> : <OrderEmblem {...p} />;
}

export function RoleEmblem({ role, ...p }: P & { role: Role }) {
  if (role === 'republican') return <RepublicEmblem {...p} />;
  if (role === 'order') return <OrderEmblem {...p} />;
  return <ShadowEmblem {...p} />;
}

export function PowerIcon({ power, size = 28, className }: P & { power: Power }) {
  const common = { viewBox: '0 0 48 48', width: size, height: size, className, 'aria-hidden': true } as const;
  switch (power) {
    case 'investigate': // dossier with an eye
      return (
        <svg {...common}>
          <path fill="currentColor" d="M4 12 h14 l4 4 h22 v26 h-40z" opacity="0.9" />
          <path fill="var(--icon-bg, #f3e9d2)" d="M10 29 q14 -12 28 0 q-14 12 -28 0z" />
          <circle fill="currentColor" cx="24" cy="29" r="5" />
          <circle fill="var(--icon-bg, #f3e9d2)" cx="25.5" cy="27.5" r="1.6" />
        </svg>
      );
    case 'peek': // three fanned cards
      return (
        <svg {...common}>
          <rect fill="currentColor" x="9" y="12" width="15" height="22" rx="2" transform="rotate(-16 16 34)" />
          <rect fill="currentColor" x="17" y="9" width="15" height="22" rx="2" stroke="var(--icon-bg, #f3e9d2)" strokeWidth="1.5" />
          <rect fill="currentColor" x="25" y="12" width="15" height="22" rx="2" transform="rotate(16 32 34)" stroke="var(--icon-bg, #f3e9d2)" strokeWidth="1.5" />
          <path fill="currentColor" d="M8 41 q16 -9 32 0 q-16 9 -32 0z" />
          <circle fill="var(--icon-bg, #f3e9d2)" cx="24" cy="41" r="3" />
        </svg>
      );
    case 'special_election': // placard handed on
      return (
        <svg {...common}>
          <rect fill="currentColor" x="4" y="10" width="26" height="12" rx="2" />
          <rect fill="currentColor" x="15" y="22" width="4" height="10" />
          <rect fill="currentColor" x="9" y="32" width="16" height="4" />
          <path fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" d="M30 30 q10 0 10 -12" />
          <path fill="currentColor" d="M33 22 l7 -9 l7 9z" />
          <circle fill="currentColor" cx="38" cy="40" r="5" />
        </svg>
      );
    case 'execute': // portrait with a mourning sash
      return (
        <svg {...common}>
          <rect fill="none" stroke="currentColor" strokeWidth="4" x="8" y="5" width="32" height="38" rx="2" />
          <circle fill="currentColor" cx="24" cy="19" r="6" />
          <path fill="currentColor" d="M13 38 q11 -16 22 0z" />
          <path fill="currentColor" d="M6 34 L34 4 L42 4 L42 10 L14 42 L6 42z" />
        </svg>
      );
  }
}

export function VetoStamp({ size = 40, label = 'VETO' }: { size?: number; label?: string }) {
  return (
    <svg viewBox="0 0 80 40" width={size * 2} height={size} aria-hidden>
      <rect x="3" y="3" width="74" height="34" rx="4" fill="none" stroke="currentColor" strokeWidth="3" />
      <text x="40" y="29" textAnchor="middle" fill="currentColor" style={{ font: '24px "Bebas Neue"', letterSpacing: 3 }}>
        {label}
      </text>
    </svg>
  );
}

/** Art-deco sunburst used behind emblems and on posters. */
export function Sunburst({ rays = 24, color = 'currentColor', opacity = 0.18, cx = 50, cy = 50, r = 80 }: { rays?: number; color?: string; opacity?: number; cx?: number; cy?: number; r?: number }) {
  const step = (Math.PI * 2) / rays;
  const paths = [];
  for (let i = 0; i < rays; i += 2) {
    const a0 = i * step;
    const a1 = a0 + step;
    paths.push(
      `M${cx},${cy} L${(cx + r * Math.cos(a0)).toFixed(2)},${(cy + r * Math.sin(a0)).toFixed(2)} L${(cx + r * Math.cos(a1)).toFixed(2)},${(cy + r * Math.sin(a1)).toFixed(2)}Z`,
    );
  }
  return <path d={paths.join(' ')} fill={color} opacity={opacity} />;
}
