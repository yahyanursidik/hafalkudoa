import { Cloud } from "./parts.js";

function Lawn() {
  return (
    <>
      <path d="M-450 126h331v42h-331zM319 126h331v42H319z" fill="#8ccb95" />
      <path d="M-120 128c60-34 130-30 180-6s110-34 260 4v42h-440z" fill="#8ccb95" />
      <path d="M-450 146h331v278h-331zM319 146h331v278H319z" fill="#5fb073" />
      <path d="M-120 146c90-20 330-20 440 0v278h-440z" fill="#5fb073" />
      <path d="M-70 158l4-9 4 9M-46 168l4-9 4 9M232 160l4-9 4 9M258 170l4-9 4 9M150 158l3-8 4 8" stroke="#3f8f57" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

function Flower({ x, y, color, delay = 0 }: { readonly x: number; readonly y: number; readonly color: string; readonly delay?: number }) {
  return (
    <g className="mv-nod" style={{ transformOrigin: `${x}px ${y}px`, animationDelay: `${delay}s` }}>
      <path d={`M${x} ${y}v-40`} stroke="#2f7d4a" strokeWidth="6" strokeLinecap="round" />
      <path d={`M${x} ${y - 6}c-14-2-20-12-19-22 12 2 19 10 19 22zM${x} ${y - 12}c12-2 18-10 18-19-11 1-18 8-18 19z`} fill="#2f7d4a" />
      <path d={`M${x - 15} ${y - 62}c5 5 10 4 15-3 5 7 10 8 15 3 2 17-5 26-15 26s-17-9-15-26z`} fill={color} />
      <path d={`M${x + 2} ${y - 38}c8-1 14-9 13-24`} stroke="#14323b" strokeWidth="3" opacity=".14" fill="none" />
    </g>
  );
}

const drops = [
  [46, 88, 0],
  [70, 90, -0.35],
  [94, 88, -0.7],
  [118, 90, -0.15],
  [58, 108, -0.5],
  [82, 110, -0.85],
  [106, 108, -0.25],
  [130, 106, -0.6],
] as const;

/** Rain on the garden and a puddle that answers: the doa when it rains. */
export function Hujan() {
  return (
    <>
      <path d="M-450-260h1100v460H-450z" fill="#93cff0" />
      <g className="mv-drift">
        <Cloud x={-46} y={34} size={1.1} fill="#dcecf4" />
        <Cloud x={248} y={26} size={1.2} fill="#dcecf4" />
      </g>
      <Lawn />
      <g className="focal">
        <g stroke="#2179bd" strokeWidth="6" strokeLinecap="round">
          {drops.map(([x, y, delay]) => (
            <path className="mv-rain" d={`M${x} ${y}l-5 15`} key={`${x}-${y}`} style={{ animationDelay: `${delay}s` }} />
          ))}
        </g>
        <g className="mv-float">
          <path d="M50 76c-17 0-27-10-27-23 0-14 12-22 26-21C55 13 71 5 90 7c16 2 27 12 31 24 18-6 35 4 35 22 0 14-11 23-27 23z" fill="#fff" />
          <path d="M50 76c-15 0-25-8-27-20 15 9 38 9 62 6s50-2 70 0c-3 9-13 14-26 14z" fill="#cfe0e9" />
        </g>
      </g>
      <Flower x={28} y={168} color="#e2573a" />
      <ellipse cx="108" cy="165" rx="46" ry="9" fill="#7ccbf2" />
      <ellipse cx="98" cy="163" rx="20" ry="3.5" fill="#d6effb" />
      <ellipse className="mv-ripple" cx="118" cy="166" rx="18" ry="4" fill="none" stroke="#fff" strokeWidth="2.5" />
      <ellipse className="mv-ripple" cx="92" cy="167" rx="14" ry="3" fill="none" stroke="#fff" strokeWidth="2.5" style={{ animationDelay: "-1s" }} />
    </>
  );
}

function Leaf({ x, y, color, delay }: { readonly x: number; readonly y: number; readonly color: string; readonly delay: number }) {
  return (
    <path
      className="mv-leaf"
      d={`M${x} ${y}c8-9 18-9 24-3-6 8-16 10-24 3z`}
      fill={color}
      style={{ animationDelay: `${delay}s` }}
    />
  );
}

/** A bending tree, flying leaves, a far flash: the doa in a storm. */
export function Angin() {
  return (
    <>
      <path d="M-450-260h1100v460H-450z" fill="#7fa9c4" />
      <path d="M-450 20h1100v60H-450z" fill="#93b9d0" opacity=".6" />
      <Lawn />
      <g className="focal">
        <path className="mv-flash" d="M132 50l-22 34h16l-10 30 32-40h-17l15-24z" fill="#ffd23f" stroke="#fff3c4" strokeWidth="3" strokeLinejoin="round" />
        <g className="mv-float">
          <path d="M92 58c-15 0-25-9-25-21 0-13 11-20 23-19 6-17 21-24 38-22 14 2 24 11 28 22 16-5 31 4 31 20 0 13-10 20-24 20z" fill="#56707f" />
          <path d="M92 58c-13 0-22-7-25-17 14 8 34 8 56 5s45-2 63 0c-3 8-11 12-23 12z" fill="#3f5765" />
        </g>
        <g className="mv-bend" style={{ transformOrigin: "44px 166px" }}>
          <path d="M40 166c-2-30 2-50 14-72" stroke="#7a4a2b" strokeWidth="10" fill="none" strokeLinecap="round" />
          <path d="M44 128c6-6 14-9 22-9" stroke="#7a4a2b" strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M22 92c-8-22 8-42 30-42 12-10 32-8 40 6 16 4 22 20 14 34-6 12-22 16-32 10-14 12-42 8-52-8z" fill="#3f8f57" />
          <path d="M34 86c10 8 28 8 40-2 12 6 24 2 30-6-2 14-18 24-30 18-14 10-34 6-40-10z" fill="#2f7d4a" opacity=".6" />
        </g>
      </g>
      <path className="mv-wind" d="M112 128h44c10 0 12-12 3-13M96 142h74c11 0 13 13 3 14M-60 104h60M-76 118h46" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".85" />
      <Leaf x={104} y={112} color="#dca61a" delay={0} />
      <Leaf x={126} y={96} color="#79c98f" delay={-1.1} />
      <Leaf x={92} y={134} color="#e2573a" delay={-2} />
    </>
  );
}
