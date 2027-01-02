import type { ReactNode } from "react";

/**
 * Shapes shared by several pictures. Every picture is drawn on a 200 × 176
 * sheet; walls and floors run far past its edges, so the same drawing fills a
 * small room in the house and a wide banner above a lesson.
 *
 * Two shapes stay out of every picture, because they belong to other faiths:
 * nothing looks like a bell (so lamps are round), and no bars cross in a window.
 */

export function Room({ wall, floor, children }: { readonly wall: string; readonly floor: string; readonly children?: ReactNode }) {
  return (
    <>
      <path d="M-450-260h1100v396H-450z" fill={wall} />
      {children}
      <path d="M-450 134h1100v290H-450z" fill={floor} />
      <path d="M-450 129h1100v6H-450z" fill="#fff" opacity=".7" />
    </>
  );
}

export function Shadow({ cx, cy, rx, ry = rx / 7 }: { readonly cx: number; readonly cy: number; readonly rx: number; readonly ry?: number }) {
  return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#14323b" opacity=".16" />;
}

/** A window with its own little world: whatever is inside stays inside. */
export function Window({
  x,
  y,
  width,
  height,
  sky,
  children,
}: {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly sky: string;
  readonly children?: ReactNode;
}) {
  return (
    <>
      <rect x={x - 6} y={y - 6} width={width + 12} height={height + 12} rx="7" fill="#fff" />
      <svg x={x} y={y} width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <rect width={width} height={height} fill={sky} />
        {children}
      </svg>
      <path d={`M${x + width / 2} ${y}v${height}`} stroke="#fff" strokeWidth="3.5" />
      <path d={`M${x - 9} ${y + height + 7}h${width + 18}`} stroke="#eadfc8" strokeWidth="6" strokeLinecap="round" />
    </>
  );
}

export function Cloud({ x, y, size = 1, fill = "#fff" }: { readonly x: number; readonly y: number; readonly size?: number; readonly fill?: string }) {
  return (
    <path
      d="M-22 9c-7 0-11-4-11-9 0-6 5-9 11-8 2-7 8-11 15-10 6 1 11 5 12 10 7-2 14 1 14 8 0 6-5 9-11 9z"
      transform={`translate(${x} ${y}) scale(${size})`}
      fill={fill}
    />
  );
}

export function Plant({ x, y, size = 1, pot = "#e2573a" }: { readonly x: number; readonly y: number; readonly size?: number; readonly pot?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M0-14C-18-28-24-52-18-72-2-66 4-42 0-14z" fill="#4fa76a" />
      <path className="mv-sway-low" d="M0-14C-4-41 5-62 23-71 29-50 19-27 0-14z" fill="#79c98f" />
      <path d="M0-14c-3-10-7-22-12-34M0-14c5-12 10-24 17-34" stroke="#2f7d4a" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M-16-8h32l-5 30h-22z" fill={pot} />
      <path d="M4-8h12l-5 30H2z" fill="#14323b" opacity=".14" />
      <path d="M-19-15h38v10h-38z" fill={pot} />
      <path d="M-19-15h38v4h-38z" fill="#fff" opacity=".28" />
    </g>
  );
}

/** Three books and room for one more thing. */
export function Shelf({ x, y, children }: { readonly x: number; readonly y: number; readonly children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M4-24h9V0H4z" fill="#3aa7a2" />
      <path d="M14-29h8V0h-8z" fill="#e2573a" />
      <path d="M22-22l8-3 8 23-8 3z" fill="#ffd75e" />
      <path d="M6-19h5M16-24h4" stroke="#fff" strokeWidth="2" opacity=".8" />
      {children}
      <rect x="-2" y="0" width="64" height="6" rx="3" fill="#b97b49" />
      <path d="M8 6v6M52 6v6" stroke="#9a633a" strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}

/** A low bookcase with room for a ball on top. */
export function Bookcase({ x }: { readonly x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <Shadow cx={32} cy={159} rx={38} ry={4} />
      <rect x="0" y="66" width="64" height="92" rx="5" fill="#b97b49" />
      <path d="M6 73h52v34H6zM6 114h52v36H6z" fill="#7a4a2b" />
      <path d="M10 82h8v25h-8zM30 78h7v29h-7z" fill="#3aa7a2" />
      <path d="M19 77h10v30H19zM44 84h9v23h-9z" fill="#e2573a" />
      <path d="M38 81h6v26h-6zM10 122h11v28H10z" fill="#ffd75e" />
      <path d="M22 126h7v24h-7z" fill="#a92b8c" />
      <rect x="34" y="134" width="20" height="16" rx="3" fill="#e9b97f" />
      <circle cx="20" cy="54" r="12" fill="#f0735a" />
      <path d="M8 54h24M20 42c-7 7-7 17 0 24M20 42c7 7 7 17 0 24" stroke="#fff" strokeWidth="2.2" fill="none" opacity=".85" />
    </g>
  );
}

/** The light that fills a room once its lamp is on. */
export function LampLight({ x, y }: { readonly x: number; readonly y: number }) {
  return <circle className="lamp-glow" cx={x} cy={y} r="92" fill="url(#lamp-light)" />;
}

/** A round shade: a dome on a cord would look like a bell. */
function Globe({ x, y, r }: { readonly x: number; readonly y: number; readonly r: number }) {
  return (
    <>
      <circle className="lamp-shade" cx={x} cy={y} r={r} />
      <path
        d={`M${x - r * 0.9} ${y - r * 0.42}q${r * 0.9} ${r * 0.34} ${r * 1.8} 0M${x - r} ${y}q${r} ${r * 0.42} ${r * 2} 0M${x - r * 0.88} ${y + r * 0.46}q${r * 0.88} ${r * 0.38} ${r * 1.76} 0`}
        stroke="#7a4a2b"
        strokeWidth={r * 0.1}
        opacity=".3"
        fill="none"
      />
      <path d={`M${x - r * 0.62} ${y - r * 0.1}q${r * 0.04}-${r * 0.38} ${r * 0.36}-${r * 0.54}`} stroke="#fff" strokeWidth={r * 0.17} opacity=".75" fill="none" strokeLinecap="round" />
    </>
  );
}

export function PendantLamp({ x, drop, size = 1 }: { readonly x: number; readonly drop: number; readonly size?: number }) {
  const y = drop - 5 * size;
  return (
    <>
      <LampLight x={x} y={drop + 8} />
      <g className="mv-pendant" style={{ transformOrigin: `${x}px -60px` }}>
        <path d={`M${x}-260V${y - 17 * size}`} stroke="#7a4a2b" strokeWidth="3.5" />
        <Globe x={x} y={y} r={18 * size} />
        <path d={`M${x - 6 * size} ${y - 18 * size}h${12 * size}`} stroke="#7a4a2b" strokeWidth={5 * size} strokeLinecap="round" />
      </g>
    </>
  );
}

export function FloorLamp({ x, base = 156, top = 52 }: { readonly x: number; readonly base?: number; readonly top?: number }) {
  return (
    <>
      <LampLight x={x} y={top + 20} />
      <path d={`M${x} ${base}V${top + 24}`} stroke="#7a4a2b" strokeWidth="5" />
      <ellipse cx={x} cy={base + 1} rx="14" ry="4" fill="#7a4a2b" />
      <path className="lamp-shade" d={`M${x - 20} ${top + 28}l9-28h22l9 28z`} />
      <path d={`M${x - 11} ${top + 22}l5-16`} stroke="#fff" strokeWidth="3.5" opacity=".6" strokeLinecap="round" />
    </>
  );
}

export function TableLamp({ x, base }: { readonly x: number; readonly base: number }) {
  return (
    <>
      <LampLight x={x} y={base - 22} />
      <path d={`M${x - 7} ${base}h14M${x} ${base}v-12`} stroke="#7a4a2b" strokeWidth="5" strokeLinecap="round" />
      <path className="lamp-shade" d={`M${x - 16} ${base - 11}l7-22h18l7 22z`} />
      <path d={`M${x - 8} ${base - 16}l3.5-12`} stroke="#fff" strokeWidth="3" opacity=".6" strokeLinecap="round" />
    </>
  );
}

export function GardenLamp({ x, base = 172, top = 62 }: { readonly x: number; readonly base?: number; readonly top?: number }) {
  return (
    <>
      <LampLight x={x} y={top + 16} />
      <path d={`M${x} ${base}V${top + 30}`} stroke="#3b5560" strokeWidth="6" />
      <path d={`M${x - 8} ${base}h16`} stroke="#3b5560" strokeWidth="6" strokeLinecap="round" />
      <Globe x={x} y={top + 14} r={17} />
      <path d={`M${x - 9} ${top + 32}h18`} stroke="#3b5560" strokeWidth="6" strokeLinecap="round" />
    </>
  );
}

export function WallLamp({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <>
      <LampLight x={x + 14} y={y + 14} />
      <path d={`M${x + 14} ${y + 44}v-12M${x + 4} ${y + 46}h20`} stroke="#7a4a2b" strokeWidth="5" strokeLinecap="round" />
      <Globe x={x + 14} y={y + 16} r={15} />
    </>
  );
}

/** A pair of sandals, heels toward the viewer. */
export function Sandals({ x, y, color, strap = "#ffd75e", size = 1 }: { readonly x: number; readonly y: number; readonly color: string; readonly strap?: string; readonly size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <ellipse cx="-9" cy="0" rx="7.5" ry="14" fill={color} />
      <ellipse cx="9" cy="0" rx="7.5" ry="14" fill={color} />
      <path d="M-16-2q7-11 14 0M2-2q7-11 14 0M-9-7v-4M9-7v-4" stroke={strap} strokeWidth="3.5" fill="none" strokeLinecap="round" />
    </g>
  );
}
