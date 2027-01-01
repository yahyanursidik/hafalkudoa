import { Room, Sandals, Shadow } from "./parts.js";

const wall = "#bfe8e0";
const floor = "#7fc4b7";

function Tiles() {
  const columns = Array.from({ length: 34 }, (_, index) => `M${-432 + index * 32}-260v390`).join("");
  const rows = Array.from({ length: 10 }, (_, index) => `M-450 ${-158 + index * 32}h1100`).join("");
  return <path d={columns + rows} stroke="#fff" strokeWidth="2" opacity=".55" fill="none" />;
}

function Tap() {
  return (
    <>
      <circle cx="46" cy="62" r="15" fill="#8ca3ad" />
      <path d="M46 62h48c13 0 20 8 20 19v8" stroke="#a9bcc5" strokeWidth="18" fill="none" />
      <path d="M50 56h45c12 0 18 5 21 12" stroke="#e9f1f4" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M74 54V34" stroke="#a9bcc5" strokeWidth="10" />
      <path d="M56 32h36" stroke="#e2573a" strokeWidth="11" strokeLinecap="round" />
      <path d="M58 29h20" stroke="#fff" strokeWidth="3" opacity=".55" strokeLinecap="round" />
    </>
  );
}

function Bucket() {
  return (
    <>
      <Shadow cx={115} cy={175} rx={46} ry={5} />
      <path d="M70 124h90l-10 50H80z" fill="#f0735a" />
      <path d="M130 124h30l-10 50h-20z" fill="#c9503a" />
      <path d="M76 146h78" stroke="#ffb19e" strokeWidth="4" opacity=".7" />
      <ellipse cx="115" cy="124" rx="45" ry="9" fill="#ffb19e" />
      <ellipse cx="115" cy="125" rx="39" ry="6.5" fill="#3fa7e0" />
      <path d="M84 124c4-2 8-2 12-1" stroke="#d6effb" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </>
  );
}

function Dipper({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M34 8h20" stroke="#dca61a" strokeWidth="8" strokeLinecap="round" />
      <path d="M0 0h36l-3 24a5 5 0 0 1-5 4H8a5 5 0 0 1-5-4z" fill="#ffd75e" />
      <ellipse cx="18" cy="0" rx="18" ry="5.5" fill="#dca61a" />
      <path d="M6 10l1 11" stroke="#fff" strokeWidth="3" opacity=".7" strokeLinecap="round" />
    </g>
  );
}

function Towel({ x, y, className }: { readonly x: number; readonly y: number; readonly className?: string }) {
  return (
    <g className={className} style={{ transformOrigin: `${x + 23}px ${y}px` }}>
      <path d={`M${x} ${y}h46v74c-8 4-15-3-23 0s-15 4-23 0z`} fill="#fff" />
      <path d={`M${x + 32} ${y}h14v74c-5 2-9 1-14-1z`} fill="#d3e4ec" />
      <path d={`M${x} ${y + 48}h46v7h-46zM${x} ${y + 59}h46v4h-46z`} fill="#f0735a" />
    </g>
  );
}

/** Water running into the bucket: the doa before wudhu. */
export function Wudhu() {
  return (
    <>
      <Room wall={wall} floor={floor}>
        <Tiles />
        <path d="M148 38h52" stroke="#7f98a3" strokeWidth="6" strokeLinecap="round" />
        <Towel x={152} y={38} className="mv-sway" />
      </Room>
      <g className="focal">
        <Tap />
        <path d="M106 89h17c1 14 2 24 2 36h-21c0-12 1-22 2-36z" fill="#3fa7e0" />
        <path className="mv-flow" d="M111 90c0 13-1 22-1 34M118 90c0 13 1 22 1 34" stroke="#d6effb" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="9 8" />
        <Bucket />
        <ellipse className="mv-ripple" cx="114" cy="126" rx="17" ry="3.5" fill="none" stroke="#d6effb" strokeWidth="2.5" />
        <circle className="mv-splash" cx="98" cy="118" r="3.5" fill="#3fa7e0" />
        <circle className="mv-splash" cx="133" cy="117" r="3" fill="#3fa7e0" style={{ animationDelay: "-.5s" }} />
      </g>
      <Shadow cx={34} cy={174} rx={22} ry={4} />
      <Dipper x={14} y={146} />
    </>
  );
}

/** The tap is closed and the towel waits: the doa after wudhu. */
export function Handuk() {
  return (
    <>
      <Room wall={wall} floor={floor}>
        <Tiles />
      </Room>
      <g transform="translate(-26 4) scale(.94)">
        <Tap />
        <path className="mv-drip" d="M115 92c5 7 6 10 6 13a6 6 0 0 1-12 0c0-3 1-6 6-13z" fill="#3fa7e0" />
        <Bucket />
      </g>
      <g className="focal">
        <path d="M128 26h62" stroke="#7f98a3" strokeWidth="7" strokeLinecap="round" />
        <circle cx="128" cy="26" r="6" fill="#5f7782" />
        <circle cx="190" cy="26" r="6" fill="#5f7782" />
        <g className="mv-sway" style={{ transformOrigin: "159px 26px" }}>
          <path d="M134 24h50v84c-9 5-16-3-25 0s-16 5-25 0z" fill="#ffd75e" />
          <path d="M168 24h16v84c-5 3-11 2-16-1z" fill="#dca61a" opacity=".55" />
          <path d="M134 80h50v7h-50zM134 92h50v4h-50z" fill="#fff" />
          <path d="M141 34v38" stroke="#fff" strokeWidth="4" opacity=".6" strokeLinecap="round" />
        </g>
      </g>
      <path d="M140 158c9-6 24-6 30 0 5 5-3 9-14 9s-22-3-16-9z" fill="#3fa7e0" opacity=".55" />
      <path d="M148 158c5-2 10-2 14 0" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity=".8" />
    </>
  );
}

function DropSign({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <>
      <rect x={x - 13} y={y - 13} width="26" height="28" rx="6" fill="#fff" />
      <path d={`M${x} ${y - 9}c6 8 8 11 8 14a8 8 0 0 1-16 0c0-3 2-6 8-14z`} fill="#3fa7e0" />
    </>
  );
}

const hallWall = "#e2eef1";
const hallFloor = "#9fb9c2";

/** Toes toward the viewer: whoever made these is walking out. */
const footprints = [
  { x: 84, y: 116, size: 0.62, side: 1 },
  { x: 110, y: 128, size: 0.72, side: -1 },
  { x: 74, y: 142, size: 0.82, side: 1 },
  { x: 116, y: 155, size: 0.92, side: -1 },
] as const;

/** Wet footprints leading away from the open door: the doa on leaving. */
export function KeluarMandi() {
  return (
    <>
      <Room wall={hallWall} floor={hallFloor}>
        <path d="M-450 92h1100v42H-450z" fill="#fff" opacity=".45" />
      </Room>
      <rect x="52" y="4" width="88" height="134" rx="6" fill="#fff" />
      <svg x="60" y="12" width="72" height="126" viewBox="0 0 72 126">
        <rect width="72" height="126" fill={wall} />
        <path d="M0 24h72M0 52h72M0 80h72M18 0v100M46 0v100" stroke="#fff" strokeWidth="2.5" opacity=".7" />
        <path d="M0 98h72v28H0z" fill="#57a394" />
        <path d="M0 95h72v4H0z" fill="#fff" opacity=".75" />
        <ellipse cx="36" cy="109" rx="22" ry="3" fill="#14323b" opacity=".18" />
        <path d="M0 40h34v8" stroke="#a9bcc5" strokeWidth="9" fill="none" />
        <path d="M18 40V30M10 29h16" stroke="#e2573a" strokeWidth="6" strokeLinecap="round" />
        <path d="M16 76h40l-5 32H21z" fill="#f0735a" />
        <ellipse cx="36" cy="76" rx="20" ry="4.5" fill="#3fa7e0" />
      </svg>
      <g className="mv-door-wide" style={{ transformOrigin: "132px 75px" }}>
        <path d="M132 12l44-6v146l-44-14z" fill="#3aa7a2" />
        <path d="M141 24l26-3v44l-26 1zM141 78l26 1v52l-26-7z" fill="#2b8b88" />
        <circle cx="168" cy="76" r="4.5" fill="#ffd75e" />
      </g>
      <path d="M44 142h104l10 30H34z" fill="#f0735a" />
      <path d="M43 149h106M38 164h116" stroke="#ffb19e" strokeWidth="3.5" />
      <g className="focal">
        {footprints.map(({ x, y, size, side }, turn) => (
          <g key={y} transform={`translate(${x} ${y}) scale(${size * side} ${size})`}>
            <g className="mv-step" fill="#2f8fca" style={{ animationDelay: `${turn * 0.5}s` }}>
              <path d="M-4-11c5-1 7 3 6 8-1 4 4 6 4 11 0 5-4 7-8 7s-7-3-7-8c0-4 2-6 1-10-1-4 0-7 4-8z" />
              <circle cx="-7" cy="17" r="2.4" />
              <circle cx="-2" cy="19" r="2.4" />
              <circle cx="3" cy="18.5" r="2.4" />
              <circle cx="8" cy="15.5" r="2.8" />
            </g>
          </g>
        ))}
      </g>
    </>
  );
}

/** A closed door and sandals in front: the doa before entering. */
export function MasukMandi() {
  return (
    <>
      <Room wall={hallWall} floor={hallFloor}>
        <path d="M-450 92h1100v42H-450z" fill="#fff" opacity=".45" />
      </Room>
      <rect x="52" y="4" width="88" height="134" rx="6" fill="#fff" />
      <rect x="60" y="12" width="72" height="126" fill={wall} />
      <g className="focal">
        <g className="mv-door" style={{ transformOrigin: "60px 75px" }}>
          <path d="M60 12h72v126H60z" fill="#3aa7a2" />
          <path d="M118 12h14v126h-14z" fill="#155b5a" opacity=".3" />
          <path d="M70 82h52v46H70z" fill="#2b8b88" />
          <path d="M70 82h52v5H70z" fill="#155b5a" opacity=".4" />
          <DropSign x={96} y={46} />
          <path d="M118 78h9" stroke="#ffd75e" strokeWidth="7" strokeLinecap="round" />
        </g>
      </g>
      <path d="M44 142h104l10 30H34z" fill="#ffd75e" />
      <path d="M43 149h106M38 164h116" stroke="#dca61a" strokeWidth="3.5" />
      <g className="mv-hop">
        <Sandals x={96} y={157} color="#216ee1" strap="#fff" size={0.86} />
      </g>
    </>
  );
}
