import { C, FONT } from './cards.tsx';
import { OrderEmblem, RepublicEmblem, ShadowEmblem } from './emblems.tsx';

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

function Banner({ x, w = 46 }: { x: number; w?: number }) {
  return (
    <g>
      <rect x={x} y="196" width={w} height="196" fill={C.red} />
      <path d={`M${x} 392 L${x + w / 2} 374 L${x + w} 392 V410 L${x + w / 2} 392 L${x} 410 Z`} fill={C.red} />
      <rect x={x + 4} y="196" width="2" height="190" fill={C.paper} opacity="0.6" />
      <rect x={x + w - 6} y="196" width="2" height="190" fill={C.paper} opacity="0.6" />
      <rect x={x - 4} y="190" width={w + 8} height="7" rx="3" fill={C.ink} />
      <g transform={`translate(${x + 5} 270)`} color={C.paper}>
        <OrderEmblem size={w - 10} accent={C.red} />
      </g>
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
  const crowd = Array.from({ length: 22 }, (_, i) => 6 + i * 18.5);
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
      {/* searchlights */}
      <path d="M40 520 L150 190 H182 Z M360 520 L250 190 H218 Z" fill={C.blueLight} opacity="0.55" />

      <circle cx="200" cy="350" r="128" fill={C.blueLight} />
      <circle cx="200" cy="350" r="116" fill="none" stroke={C.paper} strokeWidth="3" strokeDasharray="0.01 9" strokeLinecap="round" />

      <g transform="translate(78 236) scale(2.44)" color={C.blue}>
        <RepublicEmblem size={100} accent={C.blueLight} />
      </g>

      <Banner x={18} />
      <Banner x={336} />

      <g transform="translate(112 300) scale(1.76)" color={C.ink}>
        <ShadowEmblem size={100} accent={C.paper} />
      </g>

      {/* the crowd */}
      <g fill={C.redInk}>
        {crowd.map((x, i) => (
          <g key={i}>
            <circle cx={x + 9} cy={i % 2 ? 458 : 462} r="10" />
            <path d={`M${x - 4} 480 C${x - 2} 468 ${x + 4} 466 ${x + 9} 466 C${x + 14} 466 ${x + 20} 468 ${x + 22} 480 Z`} />
            {i % 4 === 1 && <path d={`M${x + 16} 470 L${x + 22} 432 L${x + 28} 433 L${x + 23} 472 Z`} />}
            {i % 4 === 1 && <circle cx={x + 25} cy="430" r="5" />}
          </g>
        ))}
      </g>
      <rect x="0" y="474" width="400" height="46" fill={C.ink} />

      <ExtrudedText x={196} y={96} size={78} text="SHADOW" max={330} />
      <ExtrudedText x={196} y={170} size={54} text="CHANCELLOR" max={350} />

      <text x="200" y="503" textAnchor="middle" fill={C.paper} style={{ font: `700 13px ${FONT.label}`, letterSpacing: 3 }} textLength={330} lengthAdjust="spacingAndGlyphs">
        DEMOCRACY OR DICTATORSHIP · 1932
      </text>
      {/* worn printed border */}
      <path d="M0 0 H400 V520 H0 Z M12 12 V508 H388 V12 Z" fill={C.red} fillRule="evenodd" mask="url(#poster-mask)" />
    </svg>
  );
}
