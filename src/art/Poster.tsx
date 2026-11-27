import { C, FONT } from './cards.tsx';
import { RepublicEmblem, ShadowEmblem } from './emblems.tsx';

function ExtrudedText({ x, y, size, text, max }: { x: number; y: number; size: number; text: string; max: number }) {
  const est = text.length * size * 0.62;
  const fitProps = est > max ? { textLength: max, lengthAdjust: 'spacingAndGlyphs' as const } : {};
  const style = { font: `${size}px ${FONT.display}`, letterSpacing: 1 };
  const layers = [];
  for (let i = 8; i >= 1; i--)
    layers.push(
      <text key={i} x={x + i * 0.7} y={y + i} textAnchor="middle" fill={C.ink} style={style} {...fitProps}>
        {text}
      </text>,
    );
  return (
    <g>
      {layers}
      <text x={x} y={y} textAnchor="middle" fill={C.red} stroke={C.ink} strokeWidth="1.5" paintOrder="stroke" style={style} {...fitProps}>
        {text}
      </text>
    </g>
  );
}

/** Title poster: flat screen-print composition (original). */
export function Poster() {
  const rays = [];
  for (let i = 0; i < 18; i++) {
    const a0 = Math.PI + (i / 18) * Math.PI;
    const a1 = a0 + Math.PI / 36;
    rays.push(`M200 380 L${200 + 600 * Math.cos(a0)} ${380 + 600 * Math.sin(a0)} L${200 + 600 * Math.cos(a1)} ${380 + 600 * Math.sin(a1)}Z`);
  }
  return (
    <svg viewBox="0 0 400 520" role="img" aria-label="Shadow Chancellor">
      <defs>
        <filter id="poster-wear" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse">
          <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="12" />
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 14 -3.9" />
          <feComponentTransfer>
            <feFuncA type="discrete" tableValues="0 1 1 1 1 1 1 1 1 1" />
          </feComponentTransfer>
        </filter>
        <mask id="poster-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="520">
          <rect width="400" height="520" fill="#fff" filter="url(#poster-wear)" />
        </mask>
      </defs>
      <rect width="400" height="520" fill={C.paper} />
      <path d={rays.join(' ')} fill={C.redLight} />
      <circle cx="200" cy="350" r="128" fill={C.blueLight} />
      <circle cx="200" cy="350" r="116" fill="none" stroke={C.paper} strokeWidth="3" strokeDasharray="0.01 9" strokeLinecap="round" />

      <g transform="translate(78 236) scale(2.44)" color={C.blue}>
        <RepublicEmblem size={100} />
      </g>

      <rect x="0" y="470" width="400" height="50" fill={C.ink} />
      <g transform="translate(112 300) scale(1.76)" color={C.ink}>
        <ShadowEmblem size={100} accent={C.paper} />
      </g>

      <ExtrudedText x={196} y={96} size={78} text="SHADOW" max={330} />
      <ExtrudedText x={196} y={170} size={54} text="CHANCELLOR" max={350} />

      <text x="200" y="501" textAnchor="middle" fill={C.paper} style={{ font: `700 13px ${FONT.label}`, letterSpacing: 3 }} textLength={330} lengthAdjust="spacingAndGlyphs">
        A GAME OF HIDDEN LOYALTIES · 1932
      </text>
      {/* worn printed border */}
      <path d="M0 0 H400 V520 H0 Z M12 12 V508 H388 V12 Z" fill={C.red} fillRule="evenodd" mask="url(#poster-mask)" />
    </svg>
  );
}
