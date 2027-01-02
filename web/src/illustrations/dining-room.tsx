import { Room, Shadow, Window } from "./parts.js";

const wall = "#ffcfb8";
const floor = "#e39a79";

function Table() {
  return (
    <>
      <Shadow cx={100} cy={181} rx={92} ry={5} />
      <path d="M22 132h15v50H22zM163 132h15v50h-15z" fill="#9a633a" />
      <rect x="-6" y="122" width="212" height="16" rx="8" fill="#c98748" />
      <rect x="-6" y="122" width="212" height="6.5" rx="3" fill="#e9b97f" />
    </>
  );
}

function Kitchen() {
  return (
    <>
      <Window x={-58} y={24} width={58} height={50} sky="#a9dcf7">
        <circle cx="40" cy="16" r="9" fill="#ffd23f" />
        <path d="M-4 52c14-14 30-10 38-4 10-7 20-6 28 4z" fill="#79c98f" />
      </Window>
      <path d="M210 74h86" stroke="#b97b49" strokeWidth="7" strokeLinecap="round" />
      <path d="M222 44h18v26h-18z" fill="#3aa7a2" />
      <path d="M220 40h22v7h-22z" fill="#1f7a78" />
      <path d="M250 50h20v20h-20z" fill="#ffd75e" />
      <path d="M248 46h24v7h-24z" fill="#dca61a" />
    </>
  );
}

/** A warm plate of rice: the doa before eating. */
export function Makan() {
  return (
    <>
      <Room wall={wall} floor={floor}>
        <Kitchen />
      </Room>
      <Table />
      <g className="focal">
        <ellipse cx="82" cy="122" rx="60" ry="8" fill="#a8693a" opacity=".5" />
        <ellipse cx="82" cy="117" rx="58" ry="10.5" fill="#c6d9e1" />
        <ellipse cx="82" cy="113" rx="58" ry="10.5" fill="#fff" />
        <ellipse cx="82" cy="113" rx="45" ry="7" fill="#eef4f6" />
        <path d="M47 113c1-28 18-43 37-43s35 15 36 43z" fill="#fffdf3" />
        <path d="M94 72c16 5 25 20 26 41H91c10-12 11-29 3-41z" fill="#eadfc0" />
        <path d="M58 99l4-2M70 104l4 1M66 90l3-3" stroke="#e4d6ae" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M62 84c-2-9 7-10 11-16 5-7 14-3 19-5 9-3 14 6 14 13 0 8-7 7-11 11-5 5-12 3-18 4-8 1-13 0-15-7z" fill="#fff" stroke="#eadfc0" strokeWidth="2.5" />
        <ellipse cx="85" cy="76" rx="10.5" ry="9" fill="#ffc21f" />
        <path d="M79 74c1-3 3-4 6-4" stroke="#fff3c4" strokeWidth="3" fill="none" strokeLinecap="round" />
        <rect x="30" y="97" width="33" height="16" rx="4" fill="#cf8638" transform="rotate(-9 47 105)" />
        <path d="M35 103l25-4M38 109l20-3" stroke="#e9b06a" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M108 113c2-17 15-23 30-20-1 14-12 22-30 20z" fill="#5fb073" />
        <path d="M110 112c8-4 15-9 22-16" stroke="#2f7d4a" strokeWidth="2.5" />
      </g>
      <path className="mv-steam" d="M70 62c-7-8 7-12 0-20" stroke="#fff" strokeWidth="5.5" fill="none" strokeLinecap="round" />
      <path className="mv-steam" d="M84 58c-7-8 7-12 0-20" stroke="#fff" strokeWidth="5.5" fill="none" strokeLinecap="round" style={{ animationDelay: "-1.1s" }} />
      <path className="mv-steam" d="M98 62c-7-8 7-12 0-20" stroke="#fff" strokeWidth="5.5" fill="none" strokeLinecap="round" style={{ animationDelay: "-2.1s" }} />
      <path d="M154 74h34l-4 48h-26z" fill="#e3f4fb" />
      <path d="M155.5 88h31l-3 34h-25z" fill="#8fd0f0" />
      <path d="M176 74h12l-4 48h-10z" fill="#5aa9d4" opacity=".4" />
      <path d="M160 80l2 34" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" opacity=".85" />
    </>
  );
}

/** A tall glass of milk: the doa for drinking milk. */
export function Susu() {
  return (
    <>
      <Room wall={wall} floor={floor}>
        <Kitchen />
      </Room>
      <Table />
      <path d="M132 70l8-16h28l8 16v52h-44z" fill="#3aa7a2" />
      <path d="M140 54h28v-9h-28z" fill="#1f7a78" />
      <path d="M160 70l8-16 8 16v52h-16z" fill="#155b5a" opacity=".35" />
      <path d="M132 86h44v22h-44z" fill="#fff" />
      <path d="M154 88c5 7 7 9 7 12a7 7 0 0 1-14 0c0-3 2-5 7-12z" fill="#8fd0f0" />
      <g className="focal">
        <ellipse cx="88" cy="123" rx="30" ry="5" fill="#a8693a" opacity=".5" />
        <path d="M58 44h56l-7 73c0 8-42 8-42 0z" fill="#e3f4fb" />
        <path d="M60 64h52l-5 53c0 7-38 7-42 0z" fill="#fff" />
        <path d="M96 64h16l-5 53c0 4-5 6-12 6z" fill="#d6e8f0" />
        <ellipse className="mv-milk" cx="86" cy="64" rx="26" ry="5" fill="#fffef6" stroke="#dbe9ef" strokeWidth="2" />
        <ellipse cx="86" cy="44" rx="28" ry="5.5" fill="#f4fbfe" stroke="#a5cddd" strokeWidth="3" />
        <path d="M58 44l7 73c0 8 42 8 42 0l7-73" fill="none" stroke="#a5cddd" strokeWidth="3" />
        <path d="M67 54l4 52" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M67 72l3 34" stroke="#d6e8f0" strokeWidth="4.5" strokeLinecap="round" />
      </g>
      <ellipse cx="30" cy="119" rx="27" ry="6" fill="#c6d9e1" />
      <ellipse cx="30" cy="117" rx="27" ry="6" fill="#fff" />
      <circle cx="22" cy="109" r="9.5" fill="#cf8638" />
      <circle cx="39" cy="110" r="9.5" fill="#dba76c" />
      <path d="M19 106h.1M25 111h.1M36 107h.1M42 112h.1" stroke="#7a4a2b" strokeWidth="3.5" strokeLinecap="round" />
    </>
  );
}

/** A clean plate with the spoon at rest: the doa after eating. */
export function PiringKosong() {
  return (
    <>
      <Room wall={wall} floor={floor}>
        <Kitchen />
      </Room>
      <Table />
      <path d="M4 101c0 12 8 21 20 21s20-9 20-21z" fill="#9a633a" />
      <path d="M4 101h40" stroke="#c98748" strokeWidth="5" strokeLinecap="round" />
      <path d="M8 99C4 84 12 70 24 64l3 5C18 78 16 88 20 99z" fill="#ffd23f" />
      <path d="M17 99c-2-13 3-27 11-35l4 4c-5 9-6 20-2 31z" fill="#ffdf70" />
      <path d="M27 99c-1-12 1-25 5-34l5 2c-1 11 0 21 5 31z" fill="#ffd23f" />
      <path d="M24 64l8-5 5 5-3 5z" fill="#7a4a2b" />
      <g className="focal">
        <ellipse cx="102" cy="123" rx="54" ry="7" fill="#a8693a" opacity=".5" />
        <ellipse cx="102" cy="115" rx="53" ry="14" fill="#c6d9e1" />
        <ellipse cx="102" cy="110" rx="53" ry="14" fill="#fff" />
        <ellipse cx="102" cy="109" rx="38" ry="8.5" fill="#e6eff3" />
        <path d="M78 107h.1M84 111h.1M90 108h.1" stroke="#e0cfa0" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M118 106l34-26" stroke="#8ca3ad" strokeWidth="5" strokeLinecap="round" />
        <ellipse cx="112" cy="110" rx="12" ry="6" fill="#a9bcc5" transform="rotate(-28 112 110)" />
        <ellipse cx="111" cy="109" rx="7" ry="3" fill="#e9f1f4" transform="rotate(-28 111 109)" />
        <path className="mv-shine" d="M62 104c7-5 15-7 24-7" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />
      </g>
      <path d="M160 74h32l-4 48h-24z" fill="#e3f4fb" />
      <path d="M163 112h26l-1 10h-24z" fill="#8fd0f0" />
      <path d="M166 80l2 34" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" opacity=".85" />
    </>
  );
}

/** A meal that has already begun: the doa for when Bismillah was forgotten. */
export function SisaMakan() {
  return (
    <>
      <Room wall={wall} floor={floor}>
        <Kitchen />
      </Room>
      <Table />
      <g className="focal">
        <ellipse cx="82" cy="122" rx="60" ry="8" fill="#a8693a" opacity=".5" />
        <ellipse cx="82" cy="117" rx="58" ry="10.5" fill="#c6d9e1" />
        <ellipse cx="82" cy="113" rx="58" ry="10.5" fill="#fff" />
        <ellipse cx="82" cy="113" rx="45" ry="7" fill="#eef4f6" />
        <path d="M84 113c-7-5-3-11 2-13-5-7 1-15 8-15 15 0 25 11 26 28z" fill="#fffdf3" />
        <path d="M104 88c9 4 15 13 16 25h-20c7-8 8-16 4-25z" fill="#eadfc0" />
        <path d="M46 112h.1M54 115h.1M62 111h.1M71 115h.1" stroke="#e4d6ae" strokeWidth="5" strokeLinecap="round" />
        <path d="M120 112c-2-13 6-21 18-22 3 12-4 22-18 22z" fill="#5fb073" />
        <g className="mv-say">
          <path d="M62 78L24 52" stroke="#8ca3ad" strokeWidth="6" strokeLinecap="round" />
          <ellipse cx="71" cy="84" rx="15" ry="8" fill="#a9bcc5" transform="rotate(34 71 84)" />
          <path d="M60 78c2-9 11-12 17-8 7 0 10 7 7 13-8 3-18 1-24-5z" fill="#fffdf3" stroke="#eadfc0" strokeWidth="2" />
        </g>
      </g>
      <path d="M154 74h34l-4 48h-26z" fill="#e3f4fb" />
      <path d="M157 104h28l-1.5 18h-25z" fill="#8fd0f0" />
      <path d="M160 80l2 34" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" opacity=".85" />
    </>
  );
}
