import { Bookcase, Cloud, Plant, Room, Shadow, Shelf, TableLamp, Window } from "./parts.js";

const wall = "#cbc6f0";
const floor = "#a99cdb";

function Curtains({ open }: { readonly open: boolean }) {
  return (
    <>
      <path className="mv-sway" d={open ? "M93 18h15c2 26-1 48-9 74h-7z" : "M93 18h22c3 27-5 48-16 72h-7z"} fill="#f0735a" />
      <path className="mv-sway" d={open ? "M192 18h-15c-2 26 1 48 9 74h7z" : "M192 18h-22c-3 27 5 48 16 72h7z"} fill="#f0735a" style={{ animationDelay: "-1.4s" }} />
      <path d={open ? "M97 20c2 24 0 46-4 66M188 20c-2 24 0 46 4 66" : "M100 20c2 24-1 44-6 62M185 20c-2 24 1 44 6 62"} stroke="#c9503a" strokeWidth="2.5" opacity=".5" fill="none" />
      <path d="M84 17h117" stroke="#9a633a" strokeWidth="5" strokeLinecap="round" />
    </>
  );
}

/** Only wide banners are wide enough to show these. */
function Sides() {
  return (
    <>
      <Shadow cx={-40} cy={160} rx={24} ry={4} />
      <Plant x={-40} y={138} size={1.05} pot="#3aa7a2" />
      <Bookcase x={222} />
    </>
  );
}

function BedFrame() {
  return (
    <>
      <Shadow cx={84} cy={163} rx={76} ry={8} />
      <path d="M26 146h9v15h-9zM134 146h9v15h-9z" fill="#7a4a2b" />
      <rect x="7" y="82" width="15" height="74" rx="7.5" fill="#9a633a" />
      <path d="M10 90v58" stroke="#c98748" strokeWidth="3" strokeLinecap="round" opacity=".7" />
      <rect x="16" y="118" width="136" height="24" rx="8" fill="#fff" />
      <rect x="16" y="137" width="136" height="12" rx="4" fill="#b97b49" />
    </>
  );
}

function Pillow() {
  return (
    <>
      <rect x="24" y="100" width="46" height="25" rx="12" fill="#fff8e6" />
      <path d="M29 116c11 7 31 7 40-2-1 8-5 11-11 11H35c-6 0-10-4-10-9z" fill="#ead9b0" />
    </>
  );
}

function Nightstand() {
  return (
    <>
      <Shadow cx={178} cy={159} rx={20} ry={4} />
      <rect x="160" y="126" width="36" height="31" rx="4" fill="#b97b49" />
      <rect x="157" y="123" width="42" height="7" rx="3" fill="#dba76c" />
      <path d="M164 141h28" stroke="#8a5631" strokeWidth="2" />
      <circle cx="178" cy="136" r="2.3" fill="#5f3c20" />
      <circle cx="178" cy="148" r="2.3" fill="#5f3c20" />
    </>
  );
}

/** Night outside: the doa before sleep. */
export function Malam() {
  return (
    <>
      <Room wall={wall} floor={floor}>
        <Shelf x={18} y={58}>
          <circle cx="47" cy="-9" r="9" fill="#f0735a" />
          <path d="M38-9h18M47-18c-5 5-5 13 0 18M47-18c5 5 5 13 0 18" stroke="#fff" strokeWidth="1.8" fill="none" opacity=".85" />
        </Shelf>
        <Window x={104} y={28} width={78} height={56} sky="#26356f">
          <circle className="focal" cx="44" cy="22" r="14" fill="#ffe9a8" />
          <path d="M39 15a3 3 0 1 0 .1 0zM48 25a4 4 0 1 0 .1 0zM51 14a2 2 0 1 0 .1 0z" fill="#f2cf7c" />
          <g className="mv-drift">
            <Cloud x={20} y={34} size={0.72} fill="#6a7bc0" />
            <Cloud x={66} y={45} size={0.6} fill="#5366ab" />
          </g>
        </Window>
        <Curtains open={false} />
      </Room>
      <Sides />
      <BedFrame />
      <Pillow />
      <g className="focal">
        <path d="M58 142v-20c0-12 8-20 20-20h57c11 0 17 8 17 18v22z" fill="#f0735a" />
        <path d="M78 126h74v16H78z" fill="#c9503a" opacity=".45" />
        <path d="M58 142v-20c0-12 8-20 20-20h9c-9 4-13 10-13 20v20z" fill="#ffd9cf" />
        <circle cx="98" cy="114" r="4" fill="#ffd75e" />
        <circle cx="119" cy="114" r="4" fill="#ffd75e" />
        <circle cx="140" cy="114" r="4" fill="#ffd75e" />
      </g>
      <Nightstand />
    </>
  );
}

/** Sun outside, blanket folded: the doa on waking. */
export function Pagi() {
  return (
    <>
      <Room wall={wall} floor={floor}>
        <g>
          <Shadow cx={50} cy={60} rx={17} ry={3} />
          <path d="M38 54l-6 7M62 54l6 7" stroke="#7a4a2b" strokeWidth="4" strokeLinecap="round" />
          <circle cx="50" cy="40" r="20" fill="#e2573a" />
          <circle cx="50" cy="40" r="15" fill="#fff" />
          <path d="M50 30v10l7 5" stroke="#14323b" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <rect x="14" y="60" width="72" height="6" rx="3" fill="#b97b49" />
        <path d="M26 66v6M74 66v6" stroke="#9a633a" strokeWidth="4" strokeLinecap="round" />
        <Window x={104} y={28} width={78} height={56} sky="#a9dcf7">
          <g className="mv-spin-slow" style={{ transformOrigin: "40px 30px" }}>
            <path d="M40 8v-6M40 58v-6M18 30h-6M68 30h-6M24.5 14.5l-4-4M59.5 49.5l-4-4M24.5 45.5l-4 4M59.5 10.5l-4 4" stroke="#ffc21f" strokeWidth="5" strokeLinecap="round" />
          </g>
          <circle className="focal" cx="40" cy="30" r="15" fill="#ffd23f" />
          <path d="M-4 58c14-16 32-14 46-5 14-9 30-8 42 5z" fill="#79c98f" />
        </Window>
        <Curtains open />
      </Room>
      <Sides />
      <path className="mv-sunbeam" d="M104 92h78l26 84H64z" fill="#fff3c4" opacity=".42" />
      <BedFrame />
      <Pillow />
      <path d="M72 118h62" stroke="#dfe7f2" strokeWidth="3" strokeLinecap="round" />
      <g className="focal">
        <rect x="92" y="92" width="58" height="28" rx="9" fill="#f0735a" />
        <path d="M92 104h58M94 112h54" stroke="#c9503a" strokeWidth="3" opacity=".55" />
        <rect x="92" y="92" width="58" height="9" rx="4.5" fill="#ffd9cf" />
      </g>
      <Nightstand />
    </>
  );
}

function Shirt({ x, y, fill, shade, className }: { readonly x: number; readonly y: number; readonly fill: string; readonly shade: string; readonly className?: string }) {
  return (
    <g className={className} style={{ transformOrigin: `${x}px ${y - 14}px` }}>
      <path d={`M${x} ${y - 14}c5 0 5-7 0-7s-4 5-1 5M${x - 20} ${y}l20-13 20 13`} stroke="#7a4a2b" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d={`M${x - 11} ${y - 5}c5 7 17 7 22 0l14 7 9 23-13 5-3-8v41h-36v-41l-3 8-13-5 9-23z`} fill={fill} />
      <path d={`M${x + 8} ${y - 1}l3-4 14 7 9 23-13 5-3-8v41H${x + 8}z`} fill={shade} opacity=".45" />
      <path d={`M${x} ${y + 3}v58`} stroke="#fff" strokeWidth="2.5" opacity=".8" />
      <path d={`M${x + 4} ${y + 14}h.1M${x + 4} ${y + 28}h.1M${x + 4} ${y + 42}h.1`} stroke="#fff" strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}

/** An open wardrobe with one shirt in front: the doa for getting dressed. */
export function Baju() {
  return (
    <>
      <Room wall={wall} floor={floor} />
      <Shadow cx={84} cy={160} rx={84} ry={7} />
      <rect x="22" y="14" width="124" height="142" rx="8" fill="#b97b49" />
      <rect x="30" y="22" width="108" height="118" fill="#6f4426" />
      <path d="M30 36h108" stroke="#d6cdb6" strokeWidth="5" />
      <path d="M22 18L2 28v132l20-8zM146 18l20 10v132l-20-8z" fill="#dba76c" />
      <path d="M7 92h8M153 92h8" stroke="#7a4a2b" strokeWidth="4" strokeLinecap="round" />
      <g>
        <path d="M43 36v6M38 42h11l4 62H42l-2-34-3 34H29z" fill="#2b3b7c" transform="translate(6 0)" />
        <path d="M121 36v6M112 42h18c-3 12-2 20 5 50h-28c6-30 7-38 5-50z" fill="#a92b8c" />
        <path d="M108 78h26" stroke="#fff" strokeWidth="3" opacity=".6" />
      </g>
      <g className="focal">
        <Shirt x={84} y={50} fill="#3aa7a2" shade="#155b5a" className="mv-sway" />
      </g>
      <rect x="30" y="122" width="108" height="26" fill="#c98748" />
      <path d="M30 135h108" stroke="#9a633a" strokeWidth="2.5" />
      <circle cx="84" cy="128" r="2.8" fill="#5f3c20" />
      <circle cx="84" cy="142" r="2.8" fill="#5f3c20" />
      <Nightstand />
      <Sides />
    </>
  );
}

/** An empty hanger and a full laundry basket: the doa for taking clothes off. */
export function LepasBaju() {
  return (
    <>
      <Room wall={wall} floor={floor}>
        <path d="M30 26h108" stroke="#9a633a" strokeWidth="8" strokeLinecap="round" />
        <path d="M52 30v6M116 30v6" stroke="#7a4a2b" strokeWidth="5" strokeLinecap="round" />
        <path className="mv-sway" d="M52 38c5 0 5 7 0 8v5M30 66l22-15 22 15z" stroke="#7a4a2b" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path className="mv-sway" d="M116 38c5 0 5 7 0 8v5M94 66l22-15 22 15z" stroke="#7a4a2b" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ animationDelay: "-1.7s" }} />
      </Room>
      <Sides />
      <Shadow cx={84} cy={163} rx={60} ry={6} />
      <g className="focal">
        <g className="mv-hop">
          <path d="M42 104c2-15 16-20 27-16 7-12 28-12 33-1 13-4 25 4 25 17z" fill="#ffd75e" />
          <path d="M60 104c3-17 20-25 35-18 9 4 12 11 12 18z" fill="#3aa7a2" />
          <path d="M74 88c6 5 14 5 20-1" stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M34 104h100l-10 52a6 6 0 0 1-6 5H50a6 6 0 0 1-6-5z" fill="#e9b97f" />
          <path d="M39 120h90M42 134h84M45 148h78M58 106l5 54M84 106v54M110 106l-5 54" stroke="#b97b49" strokeWidth="3.5" opacity=".75" />
          <path d="M34 104h100" stroke="#b97b49" strokeWidth="9" strokeLinecap="round" />
          <path d="M100 99c10-3 22-1 25 6l4 26-13 3-5-14-2 6c-7 2-12-2-12-8z" fill="#f0735a" />
          <path d="M113 126l14-4" stroke="#ffd9cf" strokeWidth="4" strokeLinecap="round" />
        </g>
      </g>
      <Nightstand />
    </>
  );
}

export function BedroomLamp() {
  return <TableLamp x={178} base={123} />;
}
