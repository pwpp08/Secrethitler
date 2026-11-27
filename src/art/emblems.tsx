// Original emblems and icons for Shadow Chancellor, drawn as SVG.
// Shapes use `currentColor`; fine details use `accent` (defaults to the
// surrounding --icon-bg colour) so they read as cut-outs in a flat print.

import type { Power, Role, Team } from '../engine/types.ts';

type P = { size?: number | string; className?: string; accent?: string; title?: string };

const BG = 'var(--icon-bg, #fbf7ef)';

function gearPath(cx: number, cy: number, rOut: number, rIn: number, teeth: number): string {
  const step = (Math.PI * 2) / teeth;
  const pt = (r: number, a: number) => `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  const parts: string[] = [];
  for (let i = 0; i < teeth; i++) {
    const a = i * step - Math.PI / 2;
    parts.push(pt(rIn, a - step * 0.5), pt(rIn, a - step * 0.25), pt(rOut, a - step * 0.16), pt(rOut, a + step * 0.16), pt(rIn, a + step * 0.25));
  }
  return `M${parts.join('L')}Z`;
}

const GEAR = gearPath(50, 50, 48, 40, 16);

/** The Republic: a domed parliament flying its flag. */
export function RepublicEmblem({ size = 64, className, title, accent }: P) {
  const d = accent ?? BG;
  const cols = [16, 28, 40, 52, 64, 76];
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} role="img" aria-label={title}>
      <g fill="currentColor">
        {/* flag */}
        <rect x="49.3" y="1" width="1.4" height="14" />
        <path d="M50.7 2 C54 1 57 4 61 2.6 V8.6 C57 10 54 7 50.7 8 Z" />
        {/* lantern + dome */}
        <rect x="46.5" y="14" width="7" height="5" rx="1" />
        <path d="M29 39 A21 21 0 0 1 71 39 Z" />
        <rect x="27" y="37" width="46" height="5" />
      </g>
      <g stroke={d} strokeWidth="1.1" fill="none">
        <path d="M50 19 L50 37 M50 19 C44 24 40 30 39 37 M50 19 C56 24 60 30 61 37 M50 19 C38 24 33 30 32 37 M50 19 C62 24 67 30 68 37" />
      </g>
      {[31, 37, 43, 49, 55, 61, 67].map((x) => (
        <rect key={x} x={x} y="38.2" width="2.4" height="2.6" fill={d} />
      ))}
      {/* pediment */}
      <path d="M10 51 L50 41 L90 51 Z" fill="currentColor" />
      <path d="M22 49 L50 43.5 L78 49 Z" fill={d} />
      <path d="M50 44.2 l1.1 2.3 2.5.3 -1.8 1.7.5 2.4 -2.3 -1.2 -2.3 1.2.5 -2.4 -1.8 -1.7 2.5 -.3z" fill="currentColor" />
      <rect x="10" y="51" width="80" height="6" fill="currentColor" />
      <rect x="12" y="53" width="76" height="1" fill={d} />
      {/* colonnade */}
      {cols.map((x) => (
        <g key={x}>
          <rect x={x - 1.5} y="57" width="11" height="3" fill="currentColor" />
          <rect x={x} y="60" width="8" height="22" fill="currentColor" />
          <rect x={x + 2.2} y="61" width="1" height="20" fill={d} />
          <rect x={x + 4.8} y="61" width="1" height="20" fill={d} />
          <rect x={x - 1.5} y="82" width="11" height="3" fill="currentColor" />
        </g>
      ))}
      <rect x="7" y="86" width="86" height="4" fill="currentColor" />
      <rect x="4" y="91" width="92" height="4" fill="currentColor" />
      <rect x="1" y="96" width="98" height="4" fill="currentColor" />
    </svg>
  );
}

/** The Iron Order: an armoured fist inside a riveted gear. */
export function OrderEmblem({ size = 64, className, title, accent }: P) {
  const d = accent ?? BG;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} role="img" aria-label={title}>
      <path fill="currentColor" fillRule="evenodd" d={`${GEAR} M50 16 a34 34 0 1 0 0.01 0Z`} />
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return <circle key={i} cx={50 + 36.5 * Math.cos(a)} cy={50 + 36.5 * Math.sin(a)} r="1.1" fill={d} />;
      })}
      <g fill="currentColor">
        {/* knuckles */}
        {[33, 41.5, 50, 58.5].map((x) => (
          <rect key={x} x={x} y="26" width="8.5" height="18" rx="4.2" />
        ))}
        {/* back of hand */}
        <rect x="32" y="38" width="36" height="20" rx="5" />
        {/* gauntlet cuff */}
        <path d="M35 57 H65 L68 79 H32 Z" />
      </g>
      <g stroke={d} strokeWidth="1.1" fill="none" strokeLinecap="round">
        <path d="M41.5 29 V40 M50 29 V40 M58.5 29 V40" />
        <path d="M35.5 31.5 h5 M44 31.5 h5 M52.5 31.5 h5 M61 31.5 h5" />
        {/* thumb */}
        <path d="M33 47 C38 44 50 45 58 47 C61 48 61 52 58 53 L40 53" />
        <path d="M35 61.5 H65 M34 67 H66 M33 72.5 H67" />
      </g>
      {[38, 44, 50, 56, 62].map((x) => (
        <circle key={x} cx={x} cy="75.8" r="1.1" fill={d} />
      ))}
    </svg>
  );
}

/** The Shadow: a faceless figure in a fedora and turned-up collar. */
export function ShadowEmblem({ size = 64, className, title, accent }: P) {
  const eye = accent ?? '#fbf7ef';
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} role="img" aria-label={title}>
      <g fill="currentColor">
        <path d="M10 100 C12 82 26 74 50 72 C74 74 88 82 90 100 Z" />
        <path d="M31 78 L39 62 L50 76 L61 62 L69 78 L60 92 L50 80 L40 92 Z" />
        <path d="M35 42 C34 60 41 70 50 70 C59 70 66 60 65 42 Z" />
        <path d="M27 40 C27 22 33 12 42 13 C46 15 54 15 58 13 C67 12 73 22 73 40 Z" />
        <ellipse cx="50" cy="40" rx="43" ry="7.5" />
      </g>
      <rect x="27.5" y="31" width="45" height="4.5" fill={eye} opacity="0.3" />
      <path d="M33 37 C40 39 60 39 67 37" stroke={eye} strokeWidth="0.8" opacity="0.35" fill="none" />
      <path d="M38.5 53 q5 -3.2 9 0 q-5 2.2 -9 0z M52.5 53 q4 -3.2 9 0 q-4 2.2 -9 0z" fill={eye} />
      <path d="M40 92 L50 80 L60 92" stroke={eye} strokeWidth="0.9" opacity="0.35" fill="none" />
      <circle cx="50" cy="88" r="1.3" fill={eye} opacity="0.45" />
      <circle cx="50" cy="95" r="1.3" fill={eye} opacity="0.45" />
    </svg>
  );
}

/** A ballot box: the Republic's victory. */
export function BallotBoxIcon({ size = 32, className, accent }: P) {
  const d = accent ?? BG;
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} className={className} aria-hidden>
      <rect x="15" y="3" width="18" height="16" rx="1" fill={d} stroke="currentColor" strokeWidth="2" transform="rotate(-8 24 11)" />
      <path d="M19 9 h10 M19 13 h7" stroke="currentColor" strokeWidth="1.6" transform="rotate(-8 24 11)" />
      <path d="M6 18 H42 L44 24 H4 Z" fill="currentColor" />
      <rect x="15" y="19.5" width="18" height="2.5" rx="1" fill={d} />
      <rect x="6" y="24" width="36" height="21" rx="1.5" fill="currentColor" />
      <path d="M24 28.5 l1.3 2.7 3 .4 -2.2 2.1.5 3 -2.6 -1.4 -2.6 1.4.5 -3 -2.2 -2.1 3 -.4z" fill={d} />
      <path d="M10 41 H38" stroke={d} strokeWidth="1.2" strokeDasharray="0.01 2.4" strokeLinecap="round" />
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
    case 'investigate': // secret-police dossier with a photo and an eye
      return (
        <svg {...common}>
          <path fill="currentColor" d="M3 9 h14 l3 3 h25 v31 h-42z" />
          <rect x="8" y="5" width="30" height="24" fill={BG} stroke="currentColor" strokeWidth="1.6" transform="rotate(-6 23 17)" />
          <g transform="rotate(-6 23 17)">
            <rect x="11" y="8" width="9" height="11" fill="currentColor" />
            <circle cx="15.5" cy="12" r="2.2" fill={BG} />
            <path d="M12 19 q3.5 -5 7 0z" fill={BG} />
            <path d="M23 9.5 h12 M23 13 h12 M23 16.5 h9" stroke="currentColor" strokeWidth="1.4" />
          </g>
          <path fill="currentColor" d="M3 20 h42 v23 h-42z" />
          <path fill={BG} d="M9 32 q15 -12 30 0 q-15 12 -30 0z" />
          <circle fill="currentColor" cx="24" cy="32" r="5.4" />
          <circle fill={BG} cx="25.8" cy="30.4" r="1.7" />
          <path d="M7 24 h9" stroke={BG} strokeWidth="1.4" strokeDasharray="0.01 2.4" strokeLinecap="round" />
        </svg>
      );
    case 'peek': // three decrees fanned out, watched
      return (
        <svg {...common}>
          {[
            [-18, 9],
            [0, 17],
            [18, 25],
          ].map(([rot, x], i) => (
            <g key={i} transform={`rotate(${rot} ${x + 7} 34)`}>
              <rect x={x} y="6" width="14" height="21" rx="2" fill="currentColor" stroke={BG} strokeWidth="1.6" />
              <circle cx={x + 7} cy="13" r="3" fill={BG} />
              <path d={`M${x + 3.5} 19.5 h7 M${x + 3.5} 22.5 h7`} stroke={BG} strokeWidth="1.1" />
            </g>
          ))}
          <path fill="currentColor" d="M6 40 q18 -11 36 0 q-18 11 -36 0z" />
          <path fill={BG} d="M13 40 q11 -6.5 22 0 q-11 6.5 -22 0z" />
          <circle fill="currentColor" cx="24" cy="40" r="3.6" />
        </svg>
      );
    case 'special_election': // the presidential placard passed to a chosen successor
      return (
        <svg {...common}>
          <path d="M2 6 H22 L24 9 V16 L22 19 H2 L0 16 V9 Z" fill="currentColor" transform="translate(1 0)" />
          <path d="M5 12.5 h16" stroke={BG} strokeWidth="1.3" strokeDasharray="0.01 2.3" strokeLinecap="round" />
          <path d="M12 21 C12 31 18 36 25 36" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <path d="M23 31 L30 36 L23 41 Z" fill="currentColor" />
          <circle cx="38" cy="22" r="6" fill="currentColor" />
          <path d="M28 46 C29 35 33 31 38 31 C43 31 47 35 48 46 Z" fill="currentColor" />
          <path d="M38 10 l1.2 2.5 2.7.4 -2 1.9.5 2.7 -2.4 -1.3 -2.4 1.3.5 -2.7 -2 -1.9 2.7 -.4z" fill="currentColor" />
        </svg>
      );
    case 'execute': // an oval portrait draped with a mourning ribbon
      return (
        <svg {...common}>
          <ellipse cx="22" cy="24" rx="15" ry="19" fill="none" stroke="currentColor" strokeWidth="3.4" />
          <ellipse cx="22" cy="24" rx="11" ry="15" fill="none" stroke="currentColor" strokeWidth="1" />
          <circle cx="22" cy="19" r="5" fill="currentColor" />
          <path d="M12 36 C13 29 17 26 22 26 C27 26 31 29 32 36 C29 39 15 39 12 36 Z" fill="currentColor" />
          <path d="M28 2 L36 2 L14 44 L6 44 Z" fill="currentColor" stroke={BG} strokeWidth="1.2" />
          <path d="M33 36 L41 47 L44 39 L47 46 L46 33 Z" fill="currentColor" />
          <path d="M33 36 L46 33" stroke={BG} strokeWidth="1.2" />
        </svg>
      );
  }
}
