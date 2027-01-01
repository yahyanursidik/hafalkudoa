import { Cloud, Plant, Room, Sandals, Shadow } from "./parts.js";

const wall = "#ffd873";
const floor = "#d28a55";

function Panels() {
  return (
    <>
      <rect x="64" y="22" width="72" height="122" fill="#1f7a78" />
      <rect x="74" y="33" width="52" height="42" rx="5" fill="#9fd6f4" />
      <path d="M78 68l20-31M88 72l12-18" stroke="#fff" strokeWidth="4" opacity=".55" strokeLinecap="round" />
      <path d="M100 33v42M74 54h52" stroke="#1f7a78" strokeWidth="5" />
      <rect x="74" y="88" width="52" height="44" rx="5" fill="#35a09c" />
      <path d="M122 22h14v122h-14z" fill="#0f4f50" opacity=".35" />
      <circle cx="126" cy="83" r="5.5" fill="#ffd75e" />
    </>
  );
}

function Mat() {
  return (
    <>
      <path d="M44 150h112l12 24H32z" fill="#e2573a" />
      <path d="M41 156h118M37 166h126" stroke="#ffb19e" strokeWidth="3.5" />
    </>
  );
}

/** The warm inside of the house, seen through the open door. */
function Inside() {
  return (
    <svg x="64" y="22" width="72" height="122" viewBox="0 0 72 122">
      <rect width="72" height="122" fill="#fff0c2" />
      <path d="M0 96h72v26H0z" fill="#e9b97f" />
      <path d="M0 93h72v5H0z" fill="#fff" opacity=".8" />
      <rect x="38" y="24" width="24" height="20" rx="2.5" fill="#9a633a" />
      <rect x="41" y="27" width="18" height="14" fill="#a9dcf7" />
      <path d="M34 92V74c0-7 5-11 11-11h27v36H34z" fill="#3aa7a2" />
      <rect x="28" y="78" width="14" height="24" rx="6" fill="#1f7a78" />
      <rect x="48" y="66" width="18" height="16" rx="4" fill="#ffd75e" />
    </svg>
  );
}

/** The front door swinging open: the doa on coming home. */
export function MasukRumah() {
  return (
    <>
      <Room wall={wall} floor={floor}>
        <path d="M-450-76h1100M-450-44h1100M-450-12h1100M-450 20h1100M-450 52h1100M-450 84h1100" stroke="#fff" strokeWidth="2.5" opacity=".35" />
      </Room>
      <rect x="54" y="12" width="92" height="132" rx="6" fill="#fff" />
      <Inside />
      <g className="focal">
        <g className="mv-door" style={{ transformOrigin: "64px 80px" }}>
          <Panels />
        </g>
      </g>
      <Mat />
      <Plant x={24} y={144} size={0.94} />
      <Sandals x={180} y={158} color="#2b3b7c" />
    </>
  );
}

/** Family sandals and a swinging bell: the salam at the door. */
export function Salam() {
  return (
    <>
      <Room wall={wall} floor={floor}>
        <path d="M-450-76h1100M-450-44h1100M-450-12h1100M-450 20h1100M-450 52h1100M-450 84h1100" stroke="#fff" strokeWidth="2.5" opacity=".35" />
      </Room>
      <rect x="54" y="12" width="92" height="132" rx="6" fill="#fff" />
      <Inside />
      <g transform="translate(64 0) scale(.34 1) translate(-64 0)">
        <Panels />
      </g>
      <path d="M26 22h24" stroke="#7a4a2b" strokeWidth="5" strokeLinecap="round" />
      <g className="focal">
        <g className="mv-bell" style={{ transformOrigin: "28px 24px" }}>
          <path d="M28 24v10" stroke="#7a4a2b" strokeWidth="3" />
          <circle cx="28" cy="67" r="5" fill="#b93a1a" />
          <path d="M28 32c10 0 14 9 14 18 0 7 3 9 5 13H9c2-4 5-6 5-13 0-9 4-18 14-18z" fill="#dca61a" />
          <path d="M28 32c10 0 14 9 14 18 0 7 3 9 5 13H33c3-9 2-22-5-31z" fill="#b8860b" opacity=".45" />
          <path d="M19 52c0-6 2-11 5-13" stroke="#fff" strokeWidth="3" opacity=".7" fill="none" strokeLinecap="round" />
          <path d="M8 62h40" stroke="#b8860b" strokeWidth="4" strokeLinecap="round" />
        </g>
        <path className="mv-puff" d="M2 40l-7-5M0 52h-9M5 29l-5-7" stroke="#b93a1a" strokeWidth="4" strokeLinecap="round" />
      </g>
      <Mat />
      <Sandals x={30} y={160} color="#15632f" strap="#fff" />
      <Sandals x={82} y={161} color="#a92b8c" strap="#fff" size={0.9} />
      <Sandals x={124} y={163} color="#216ee1" size={0.66} />
      <Sandals x={176} y={160} color="#2b3b7c" />
    </>
  );
}

/** School bag and shoes, and the street outside: the doa on leaving home. */
export function KeluarRumah() {
  return (
    <>
      <Room wall={wall} floor={floor}>
        <rect x="-40" y="34" width="58" height="8" rx="4" fill="#9a633a" />
        <path d="M-28 42v9M-4 42v9" stroke="#7a4a2b" strokeWidth="5" strokeLinecap="round" />
      </Room>
      <rect x="48" y="6" width="104" height="138" rx="6" fill="#fff" />
      <svg x="57" y="15" width="86" height="129" viewBox="0 0 86 129">
        <rect width="86" height="129" fill="#a9dcf7" />
        <circle cx="66" cy="20" r="11" fill="#ffd23f" />
        <g className="mv-drift">
          <Cloud x={24} y={26} size={0.6} />
        </g>
        <path d="M0 82c16-15 34-11 46-4 12-8 28-6 40 4v47H0z" fill="#8ccb95" />
        <path d="M10 74v14" stroke="#7a4a2b" strokeWidth="5" />
        <circle className="mv-sway-low" cx="10" cy="64" r="13" fill="#4fa76a" />
        <path d="M38 129c0-20 2-34 8-47h8c4 13 16 29 32 47z" fill="#eadfc8" />
        <path d="M49 88v7M50 101v9M52 116v11" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <path d="M48 12L14 2v156l34-14z" fill="#1f7a78" />
      <path d="M41 20L22 15v46l19 1zM41 76H22v60l19-5z" fill="#35a09c" />
      <circle cx="19" cy="80" r="4.5" fill="#ffd75e" />
      <Mat />
      <g className="focal">
        <g className="mv-hop">
          <Shadow cx={172} cy={163} rx={27} ry={4} />
          <path d="M158 104c0-16 28-16 28 0" stroke="#7a4a2b" strokeWidth="5" fill="none" />
          <rect x="146" y="102" width="52" height="60" rx="13" fill="#e2573a" />
          <path d="M182 102h3a13 13 0 0 1 13 13v34a13 13 0 0 1-13 13h-3z" fill="#b93a1a" opacity=".5" />
          <rect x="152" y="128" width="40" height="28" rx="7" fill="#f58a72" />
          <path d="M152 138h40" stroke="#c9503a" strokeWidth="3" />
          <path d="M172 134v8" stroke="#ffd75e" strokeWidth="6" strokeLinecap="round" />
        </g>
        <path d="M76 148h14c6 0 8 10 20 11 4 0 5 9 0 9H76z" fill="#2b3b7c" />
        <path d="M74 166h38" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        <path d="M90 150l6 6M84 150v7" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M106 153h14c6 0 8 10 20 11 4 0 5 9 0 9h-34z" fill="#3b4f9c" />
        <path d="M104 171h38" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        <path d="M120 155l6 6M114 155v7" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </>
  );
}

function Wheel({ x }: { readonly x: number }) {
  return (
    <>
      <circle cx={x} cy="146" r="17" fill="#22343c" />
      <circle cx={x} cy="146" r="9" fill="#d6e3e8" />
      <g className="mv-wheel" style={{ transformOrigin: `${x}px 146px` }}>
        <path d={`M${x} 139v14M${x - 7} 146h14`} stroke="#7f98a3" strokeWidth="3.5" strokeLinecap="round" />
      </g>
    </>
  );
}

/** A small car on its way: the doa for a journey. */
export function Kendaraan() {
  return (
    <>
      <path d="M-450-260h1100v420H-450z" fill="#a9dcf7" />
      <g className="mv-drift">
        <Cloud x={46} y={18} size={0.9} />
        <Cloud x={168} y={34} size={0.66} />
      </g>
      <path d="M-450 104c90-26 170-26 250-6 90-30 170-30 260 0 90-28 180-26 260 4 110-20 220-16 330 2v60H-450z" fill="#8ccb95" />
      <path d="M-450 128h1100v296H-450z" fill="#6b7f88" />
      <path d="M-450 128h1100v6H-450z" fill="#dfe8eb" />
      <path className="mv-road" d="M-420 170h1040" stroke="#fff" strokeWidth="6" strokeDasharray="34 26" strokeLinecap="round" />
      <path d="M-36 128v-26M244 128v-26" stroke="#7a4a2b" strokeWidth="7" />
      <circle cx="-36" cy="84" r="24" fill="#4fa76a" />
      <circle cx="244" cy="84" r="24" fill="#4fa76a" />
      <g className="focal">
        <Shadow cx={94} cy={162} rx={84} ry={5} />
        <g className="mv-bump">
          <rect x="44" y="52" width="66" height="14" rx="5" fill="#9a633a" />
          <path d="M60 52v14M92 52v14" stroke="#ffd75e" strokeWidth="4" />
          <path d="M34 104l15-32c2-4 6-6 10-6h46c5 0 9 2 12 6l21 32z" fill="#f46622" />
          <path d="M50 101l11-24h24v24zM92 77h13c3 0 5 1 7 3l15 21H92z" fill="#d6effb" />
          <path d="M66 82l-7 14M100 82l10 14" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
          <path d="M18 140v-22c0-9 7-15 16-15h110c16 0 27 9 27 23v14z" fill="#f58a3c" />
          <path d="M18 128h153v12H18z" fill="#c94c12" opacity=".45" />
          <path d="M88 104v32" stroke="#c94c12" strokeWidth="2.5" opacity=".6" />
          <path d="M96 114h11" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
          <rect x="160" y="114" width="12" height="12" rx="5" fill="#ffe79a" />
          <rect x="15" y="114" width="8" height="12" rx="3.5" fill="#b93a1a" />
        </g>
        <Wheel x={52} />
        <Wheel x={136} />
      </g>
    </>
  );
}
