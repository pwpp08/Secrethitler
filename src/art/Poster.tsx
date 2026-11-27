import { C } from './cards.tsx';
import { RepublicEmblem, ShadowEmblem, Sunburst } from './emblems.tsx';

function ExtrudedText({ x, y, size, text, max }: { x: number; y: number; size: number; text: string; max: number }) {
  const est = text.length * size * 0.74;
  const fitProps = est > max ? { textLength: max, lengthAdjust: 'spacingAndGlyphs' as const } : {};
  const style = { font: `${size}px "Limelight", serif`, letterSpacing: 1 };
  const layers = [];
  for (let i = 7; i >= 1; i--)
    layers.push(
      <text key={i} x={x + i} y={y + i} textAnchor="middle" fill={C.black} style={style} {...fitProps}>
        {text}
      </text>,
    );
  return (
    <g>
      {layers}
      <text x={x} y={y} textAnchor="middle" fill={C.paper} stroke={C.black} strokeWidth="1.2" style={style} {...fitProps}>
        {text}
      </text>
    </g>
  );
}

/** The title poster: an original art-deco propaganda-style composition. */
export function Poster({ lines, tagline }: { lines: [string, string]; tagline: string }) {
  return (
    <svg viewBox="0 0 400 520" role="img" aria-label={lines.join(' ')}>
      <defs>
        <linearGradient id="poster-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.crimson} />
          <stop offset="0.75" stopColor={C.crimsonDeep} />
          <stop offset="1" stopColor="#2a0706" />
        </linearGradient>
        <filter id="poster-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" seed="11" />
          <feColorMatrix type="matrix" values="0 0 0 0 0.1  0 0 0 0 0.05  0 0 0 0 0  0 0 0 0.35 0" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
      </defs>
      <rect width="400" height="520" fill="url(#poster-bg)" />
      <Sunburst cx={200} cy={350} r={520} rays={40} color={C.paper} opacity={0.09} />
      <circle cx="200" cy="330" r="118" fill={C.paper} opacity="0.12" />
      <circle cx="200" cy="330" r="96" fill="none" stroke={C.paper} strokeWidth="2" opacity="0.25" />

      {/* The Republic's parliament, looming behind */}
      <g transform="translate(62 196) scale(2.76)" color={C.navyDeep} opacity="0.92">
        <RepublicEmblem size={100} />
      </g>

      {/* Floor and the long shadow */}
      <rect x="0" y="456" width="400" height="64" fill="#140403" />
      <g transform="translate(206 462) scale(2.2 0.5) skewX(-40) translate(-50 0)" color="#000" opacity="0.75">
        <g transform="scale(1 -1) translate(0 -100)">
          <ShadowEmblem size={100} />
        </g>
      </g>

      {/* The Shadow */}
      <g transform="translate(115 284) scale(1.72)" color={C.black}>
        <ShadowEmblem size={100} accent={C.paper} />
      </g>

      <ExtrudedText x={198} y={92} size={66} text={lines[0]} max={330} />
      <ExtrudedText x={198} y={158} size={46} text={lines[1]} max={360} />
      <path d="M60 178 H340 M90 186 H310" stroke={C.paper} strokeWidth="2" opacity="0.7" />

      <rect x="0" y="482" width="400" height="38" fill={C.black} />
      <text x="200" y="508" textAnchor="middle" fill={C.brassLight} style={{ font: '19px "Bebas Neue", sans-serif', letterSpacing: 3 }}>
        {tagline.toUpperCase()}
      </text>
      <rect width="400" height="520" fill="#000" filter="url(#poster-grain)" pointerEvents="none" />
    </svg>
  );
}
