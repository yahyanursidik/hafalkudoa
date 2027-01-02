import { Bookcase, Plant, Room, Shadow, Window } from "./parts.js";

const wall = "#ffe6b4";
const floor = "#d9a368";

/** Only wide banners are wide enough to show these. */
function Sides() {
  return (
    <>
      <Shadow cx={-36} cy={160} rx={24} ry={4} />
      <Plant x={-36} y={138} size={1.1} />
      <Bookcase x={222} />
    </>
  );
}

function Sofa() {
  return (
    <>
      <path d="M28 128v-20c0-15 10-24 24-24h80c14 0 24 9 24 24v20z" fill="#1f7a78" />
      <path d="M92 84h40c14 0 24 9 24 24v20H92z" fill="#155b5a" opacity=".4" />
      <rect x="24" y="114" width="136" height="32" rx="12" fill="#3aa7a2" />
      <path d="M92 116v28" stroke="#1f7a78" strokeWidth="3" opacity=".6" />
      <rect x="12" y="102" width="26" height="48" rx="12" fill="#2b8b88" />
      <rect x="146" y="102" width="26" height="48" rx="12" fill="#1f7a78" />
      <rect x="44" y="90" width="31" height="29" rx="7" fill="#ffd75e" transform="rotate(-8 59 104)" />
      <rect x="116" y="92" width="28" height="27" rx="7" fill="#f0735a" transform="rotate(9 130 105)" />
    </>
  );
}

function CoffeeTable() {
  return (
    <>
      <Shadow cx={92} cy={185} rx={62} ry={5} />
      <path d="M52 164h9v20h-9zM123 164h9v20h-9z" fill="#7a4a2b" />
      <rect x="36" y="157" width="112" height="11" rx="5.5" fill="#c98748" />
      <path d="M42 160h100" stroke="#e9b97f" strokeWidth="3" strokeLinecap="round" />
    </>
  );
}

function Frames() {
  return (
    <>
      <rect x="18" y="22" width="40" height="34" rx="4" fill="#9a633a" />
      <rect x="23" y="27" width="30" height="24" fill="#a9dcf7" />
      <path d="M23 51l9-12 7 7 6-9 8 14z" fill="#5fb073" />
      <rect x="68" y="30" width="26" height="26" rx="4" fill="#e2573a" />
      <rect x="72.5" y="34.5" width="17" height="17" fill="#fff3dc" />
      <circle cx="81" cy="43" r="5" fill="#ffd23f" />
    </>
  );
}

/** An open book on the table: the doa before learning. */
export function Buku() {
  return (
    <>
      <Room wall={wall} floor={floor}>
        <Frames />
      </Room>
      <Sides />
      <Sofa />
      <CoffeeTable />
      <g className="focal">
        <path d="M44 155c16-5 34-3 48 5 14-8 32-10 48-5" stroke="#e2573a" strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M92 157c-13-9-30-11-45-6v-34c15-5 32-3 45 6z" fill="#fff" />
        <path d="M92 157c13-9 30-11 45-6v-34c-15-5-32-3-45 6z" fill="#f3ead8" />
        <path d="M54 126c10-2 19 0 28 4M54 135c10-2 19 0 28 4M54 144c10-2 19 0 28 4M130 126c-10-2-19 0-28 4M130 135c-10-2-19 0-28 4M130 144c-10-2-19 0-28 4" stroke="#8aa3ad" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        <g className="mv-page">
          <path d="M92 157c13-9 29-11 43-7v-33c-14-4-30-3-43 6z" fill="#fff" />
          <path d="M102 131c8-4 16-6 25-5M102 141c8-4 16-6 25-5" stroke="#8aa3ad" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        </g>
      </g>
    </>
  );
}

function Armchair({ x, seat, back }: { readonly x: number; readonly seat: string; readonly back: string }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <Shadow cx={32} cy={160} rx={36} ry={6} />
      <path d="M8 150h8v10H8zM48 150h8v10h-8z" fill="#7a4a2b" />
      <path d="M6 128V84c0-13 9-22 22-22h8c13 0 22 9 22 22v44z" fill={back} />
      <path d="M17 78c2-5 6-7 12-7" stroke="#fff" strokeWidth="3.5" opacity=".45" fill="none" strokeLinecap="round" />
      <rect x="8" y="116" width="48" height="30" rx="9" fill={seat} />
      <rect x="-3" y="104" width="18" height="50" rx="9" fill={seat} />
      <rect x="49" y="104" width="18" height="50" rx="9" fill={seat} />
      <path d="M53 110v38" stroke="#14323b" strokeWidth="3" opacity=".16" strokeLinecap="round" />
    </g>
  );
}

/** Two big chairs and one small stool between them: the doa for ayah and ibu. */
export function OrangTua() {
  return (
    <>
      <Room wall={wall} floor={floor}>
        <rect x="68" y="8" width="48" height="42" rx="5" fill="#9a633a" />
        <rect x="74" y="14" width="36" height="30" fill="#fff" />
        <path className="mv-beat" d="M92 40C81 33 79 28 79 24a6.5 6.5 0 0 1 13-2 6.5 6.5 0 0 1 13 2c0 4-2 9-13 16z" fill="#e2573a" />
      </Room>
      <Sides />
      <g className="focal">
        <Armchair x={16} seat="#3aa7a2" back="#1f7a78" />
        <Armchair x={104} seat="#f0735a" back="#c9503a" />
      </g>
      <Shadow cx={92} cy={176} rx={20} ry={4} />
      <path d="M80 160l-5 15M104 160l5 15" stroke="#9a633a" strokeWidth="6" strokeLinecap="round" />
      <rect x="71" y="148" width="42" height="14" rx="7" fill="#ffd75e" />
      <path d="M77 152h28" stroke="#fff" strokeWidth="3" opacity=".7" strokeLinecap="round" />
    </>
  );
}

/** A tissue jumping out of its box: the doa after sneezing. */
export function Tisu() {
  return (
    <>
      <Room wall={wall} floor={floor}>
        <Frames />
      </Room>
      <Sides />
      <Sofa />
      <CoffeeTable />
      <g className="focal">
        <g className="mv-pop">
          <path d="M72 125c6-9-1-17 5-27 5-8 13-7 17-15 3-6 9-9 16-11-2 7 1 12 4 17 5 9-3 15 1 24 2 5-1 9-3 12z" fill="#fff" />
          <path d="M82 122c3-9 1-15 6-22M97 122c1-11 7-16 7-30M107 122c-1-7 1-11 0-16" stroke="#c6d9e1" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </g>
        <rect x="52" y="119" width="80" height="39" rx="7" fill="#3f8fd8" />
        <path d="M108 119h17a7 7 0 0 1 7 7v25a7 7 0 0 1-7 7h-17z" fill="#1f5fa8" opacity=".35" />
        <path d="M68 121c0 6 48 6 48 0z" fill="#1c4f8d" />
        <path d="M52 140c10-7 17 7 27 0s17 7 27 0 17 7 26 0" stroke="#fff" strokeWidth="5" fill="none" />
      </g>
    </>
  );
}

/** A wrapped gift whose lid will not stay down: the doa for someone kind. */
export function Hadiah() {
  return (
    <>
      <Room wall={wall} floor={floor}>
        <Frames />
      </Room>
      <Sides />
      <Sofa />
      <CoffeeTable />
      <g className="focal">
        <path className="mv-gift-light" d="M58 116l-14-26h96l-14 26z" fill="#fff3c4" />
        <rect x="56" y="114" width="72" height="44" rx="5" fill="#f0735a" />
        <path d="M104 114h19a5 5 0 0 1 5 5v34a5 5 0 0 1-5 5h-19z" fill="#c9503a" opacity=".45" />
        <path d="M85 114h14v44H85z" fill="#ffd75e" />
        <g className="mv-lid">
          <rect x="50" y="102" width="84" height="16" rx="5" fill="#f58a72" />
          <path d="M85 102h14v16H85z" fill="#ffe79a" />
          <path d="M92 102c-5-16-26-21-30-11-3 9 15 12 30 11zM92 102c5-16 26-21 30-11 3 9-15 12-30 11z" fill="#ffd75e" />
          <path d="M89 99c-6-6-14-9-20-8M95 99c6-6 14-9 20-8" stroke="#dca61a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <circle cx="92" cy="101" r="6" fill="#dca61a" />
        </g>
      </g>
    </>
  );
}

function Block({ x, y, turn, fill, mark }: { readonly x: number; readonly y: number; readonly turn: number; readonly fill: string; readonly mark: "circle" | "square" | "triangle" }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <rect x="-15" y="-15" width="30" height="30" rx="5" fill={fill} />
      <path d="M-12-12h24" stroke="#fff" strokeWidth="3" opacity=".5" strokeLinecap="round" />
      {mark === "circle" && <circle r="7" fill="#fff" />}
      {mark === "square" && <rect x="-6" y="-6" width="12" height="12" rx="1.5" fill="#fff" />}
      {mark === "triangle" && <path d="M0-7l8 14H-8z" fill="#fff" />}
    </g>
  );
}

/** A tower of blocks that just fell: the doa when angry. */
export function Balok() {
  return (
    <>
      <Room wall={wall} floor={floor}>
        <Frames />
      </Room>
      <Sides />
      <Sofa />
      <ellipse cx="96" cy="170" rx="86" ry="17" fill="#f58a72" />
      <ellipse cx="96" cy="170" rx="72" ry="12" fill="#ffd9cf" />
      <g className="focal">
        <Shadow cx={104} cy={172} rx={62} ry={5} />
        <Block x={72} y={153} turn={0} fill="#216ee1" mark="square" />
        <Block x={104} y={154} turn={0} fill="#15632f" mark="circle" />
        <g className="mv-teeter" style={{ transformOrigin: "88px 138px" }}>
          <Block x={87} y={121} turn={14} fill="#f46622" mark="triangle" />
        </g>
        <Block x={145} y={157} turn={38} fill="#a92b8c" mark="square" />
        <Block x={35} y={160} turn={-24} fill="#dca61a" mark="circle" />
      </g>
      <path className="mv-puff" d="M120 120l9-7M126 131l12-1M58 124l-9-7" stroke="#c9503a" strokeWidth="4.5" strokeLinecap="round" />
    </>
  );
}

/** A clock whose hands never rest: a doa for any time of day. */
export function Jam() {
  return (
    <>
      <Room wall={wall} floor={floor} />
      <Sides />
      <g className="focal">
        <circle cx="92" cy="42" r="37" fill="#1f7a78" />
        <circle cx="92" cy="42" r="30" fill="#fff" />
        <path d="M92 17v5M92 62v5M67 42h5M112 42h5" stroke="#14323b" strokeWidth="4" strokeLinecap="round" />
        <path d="M79.5 20.5l1.5 2.5M104.5 20.5l-1.5 2.5M70.5 29.5l2.5 1.5M113.5 29.5l-2.5 1.5M70.5 54.5l2.5-1.5M113.5 54.5l-2.5-1.5M79.5 63.5l1.5-2.5M104.5 63.5l-1.5-2.5" stroke="#8aa3ad" strokeWidth="3" strokeLinecap="round" />
        <path className="mv-hour" d="M92 42L80 34" stroke="#14323b" strokeWidth="6" strokeLinecap="round" style={{ transformOrigin: "92px 42px" }} />
        <path className="mv-minute" d="M92 42L110 30" stroke="#e2573a" strokeWidth="4" strokeLinecap="round" style={{ transformOrigin: "92px 42px" }} />
        <circle cx="92" cy="42" r="4.5" fill="#14323b" />
      </g>
      <Sofa />
      <ellipse cx="92" cy="170" rx="78" ry="13" fill="#e9b97f" />
      <ellipse cx="92" cy="170" rx="62" ry="8.5" fill="#ffe6b4" />
    </>
  );
}

/** A radio calling out, and a mat laid ready in front of it: the doa after the adzan. */
export function Adzan() {
  return (
    <>
      <Room wall={wall} floor={floor} />
      <Sides />
      <Shadow cx={92} cy={148} rx={58} ry={5} />
      <path d="M50 138h9v10h-9zM125 138h9v10h-9z" fill="#7a4a2b" />
      <rect x="40" y="98" width="104" height="43" rx="6" fill="#b97b49" />
      <path d="M48 107h41v27H48zM95 107h41v27H95z" fill="#c98748" />
      <path d="M45 102h94" stroke="#e9b97f" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M83 120h.1M101 120h.1" stroke="#7a4a2b" strokeWidth="6" strokeLinecap="round" />
      <g className="focal">
        <path d="M112 50l17-30" stroke="#3b5560" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="129.5" cy="19" r="4" fill="#ffd75e" />
        <path d="M70 51v-5c0-4 3-7 7-7h16c4 0 7 3 7 7v5" stroke="#3b5560" strokeWidth="4.5" fill="none" />
        <rect x="58" y="49" width="68" height="49" rx="10" fill="#e2573a" />
        <path d="M107 49h9a10 10 0 0 1 10 10v29a10 10 0 0 1-10 10h-9z" fill="#b93d25" opacity=".45" />
        <circle cx="80" cy="74" r="16" fill="#fff3dc" />
        <circle cx="80" cy="74" r="9.5" fill="#14323b" />
        <circle cx="80" cy="74" r="3.5" fill="#fff3dc" />
        <rect x="102" y="57" width="18" height="12" rx="3" fill="#a9dcf7" />
        <path d="M113 57v12" stroke="#e2573a" strokeWidth="2.5" />
        <path d="M105.5 83h.1M117 83h.1" stroke="#ffd75e" strokeWidth="9" strokeLinecap="round" />
        <path className="mv-puff" d="M49 63c-5 7-5 15 0 22M135 63c5 7 5 15 0 22" stroke="#1f7a78" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path className="mv-puff" d="M38 56c-9 12-9 24 0 36M146 56c9 12 9 24 0 36" stroke="#1f7a78" strokeWidth="5" fill="none" strokeLinecap="round" style={{ animationDelay: "450ms" }} />
      </g>
      <path d="M44 154l-5-2M40 161l-6-2M36 168l-7-2M32 175l-7-2M140 154l5-2M144 161l6-2M148 168l7-2M152 175l7-2" stroke="#ffd75e" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M46 151h92l17 28H29z" fill="#15632f" />
      <path d="M49 156h86M37 173h110" stroke="#ffd75e" strokeWidth="3.5" />
      <path d="M92 159l14 5.5-14 5.5-14-5.5z" fill="#fff3dc" />
      <path d="M56 164.5h12M116 164.5h12" stroke="#3aa7a2" strokeWidth="5" strokeLinecap="round" />
    </>
  );
}

function Cup({ x, y, fill }: { readonly x: number; readonly y: number; readonly fill: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M8 3c9-2 9 9-1 8" stroke={fill} strokeWidth="3" fill="none" />
      <path d="M-9 0H9l-2 14c0 2-2 3-4 3h-6c-2 0-4-1-4-3z" fill={fill} />
      <ellipse cx="0" cy="0" rx="9" ry="2.8" fill="#fff" />
      <ellipse cx="0" cy=".4" rx="6.5" ry="1.7" fill="#9a633a" />
    </g>
  );
}

/** A low table, empty cushions, cooling tea: the doa when a gathering ends. */
export function Berkumpul() {
  return (
    <>
      <Room wall={wall} floor={floor}>
        <Window x={64} y={12} width={72} height={46} sky="#f8b48a">
          <circle cx="36" cy="34" r="12" fill="#f0735a" />
          <path d="M-4 48c16-13 32-9 42-3 12-8 26-7 38 3z" fill="#4b9a60" />
        </Window>
        <Plant x={18} y={118} size={0.95} />
      </Room>
      <Bookcase x={222} />
      <ellipse cx="100" cy="158" rx="118" ry="26" fill="#3aa7a2" />
      <ellipse cx="100" cy="158" rx="104" ry="21" fill="none" stroke="#fff" strokeWidth="2.5" opacity=".55" strokeDasharray="7 6" />
      <rect x="18" y="110" width="44" height="18" rx="9" fill="#a92b8c" />
      <rect x="138" y="110" width="44" height="18" rx="9" fill="#ffd75e" />
      <g className="focal">
        <path d="M62 138h8v22h-8zM130 138h8v22h-8z" fill="#7a4a2b" />
        <ellipse cx="100" cy="136" rx="64" ry="15" fill="#9a633a" />
        <ellipse cx="100" cy="131" rx="64" ry="15" fill="#dba76c" />
        <path className="mv-steam" d="M73 104c-5-6 5-9 0-15" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M88 119c-6 0-7-8-14-9" stroke="#3f8fd8" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M113 112c12-3 12 14 0 13" stroke="#3f8fd8" strokeWidth="4.5" fill="none" />
        <path d="M90 105h21c5 0 7 5 6 12-1 7-5 11-11 11H95c-6 0-10-4-11-11-1-7 1-12 6-12z" fill="#3f8fd8" />
        <path d="M108 105h3c5 0 7 5 6 12-1 7-5 11-11 11h-3c6-5 8-14 5-23z" fill="#1f5fa8" opacity=".4" />
        <path d="M90 105c1-5 5-8 10.5-8s10 3 11 8z" fill="#1f5fa8" />
        <circle cx="100.5" cy="95" r="3.5" fill="#ffd75e" />
        <Cup x={56} y={121} fill="#e2573a" />
        <Cup x={140} y={121} fill="#15632f" />
        <Cup x={74} y={130} fill="#ffd75e" />
        <ellipse cx="116" cy="139" rx="18" ry="4.5" fill="#c6d9e1" />
        <ellipse cx="116" cy="137.5" rx="18" ry="4.5" fill="#fff" />
        <path d="M107 131.5a5 4 0 1 0 .1 0M119 131a5 4 0 1 0 .1 0" fill="#c98748" />
      </g>
      <rect x="14" y="160" width="50" height="19" rx="9.5" fill="#216ee1" />
      <rect x="136" y="160" width="50" height="19" rx="9.5" fill="#f46622" />
      <path d="M22 165h34M144 165h34" stroke="#fff" strokeWidth="2.5" opacity=".5" strokeLinecap="round" />
    </>
  );
}
