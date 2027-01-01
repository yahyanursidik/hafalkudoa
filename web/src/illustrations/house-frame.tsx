/** Everything around the rooms: roof, sky, and yard. Purely decorative. */

/** Rows of terracotta tiles, and an attic lamp for a house that is fully lit. */
export function Roof({ isBright }: { readonly isBright: boolean }) {
  return (
    <svg aria-hidden="true" className="house-roof" focusable="false" viewBox="0 0 360 66">
      <path d="M286 6h22v42h-22z" fill="#c98748" />
      <path d="M282 3h30v9h-30z" fill="#9a633a" />
      <path d="M170 5q10-7 20 0l164 52q6 3 4 9H2q-2-6 4-9z" fill="#dd5230" />
      <path d="M190 5l164 52q6 3 4 9h-74z" fill="#b93a1a" opacity=".55" />
      <path
        d="M140 24q5 7 10 0t10 0 10 0 10 0 10 0 10 0 10 0 10 0M100 37q5 7 10 0t10 0 10 0 10 0M210 37q5 7 10 0t10 0 10 0 10 0 10 0M60 50q5 7 10 0t10 0 10 0 10 0 10 0 10 0 10 0M220 50q5 7 10 0t10 0 10 0 10 0 10 0 10 0 10 0"
        fill="none"
        stroke="#b93a1a"
        strokeLinecap="round"
        strokeWidth="3"
      />
      <circle cx="180" cy="40" r="16" fill="#fff3dc" />
      <circle className={isBright ? "attic is-bright" : "attic"} cx="180" cy="40" r="11" />
      <path d="M180 29v22M169 40h22" stroke="#fff3dc" strokeWidth="3" />
    </svg>
  );
}

export type SkyTime = "siang" | "sore" | "malam";

/** The sky follows the family's own clock. */
export function skyAt(moment: Date): SkyTime {
  const hour = moment.getHours() + moment.getMinutes() / 60;
  if (hour >= 5.5 && hour < 16.5) {
    return "siang";
  }
  return hour >= 16.5 && hour < 18.5 ? "sore" : "malam";
}

function SkyCloud({ className }: { readonly className: string }) {
  return (
    <svg aria-hidden="true" className={`sky-cloud ${className}`} focusable="false" viewBox="0 0 120 56">
      <path d="M28 52C12 52 3 43 3 32c0-12 10-20 22-18C29 5 42-1 57 2c13 2 22 10 26 20 15-5 33 3 33 17 0 8-7 13-17 13z" />
    </svg>
  );
}

/** A kite on its string, a daily sight above Indonesian houses. */
function Kite() {
  return (
    <svg aria-hidden="true" className="sky-kite" focusable="false" viewBox="0 0 120 190">
      <path className="kite-string" d="M52 74c-22 34 8 70-34 114" fill="none" stroke="#fff" strokeWidth="2" />
      <g className="kite-body">
        <path d="M62 4l34 40-44 34L26 30z" fill="#ffd23f" />
        <path d="M62 4l34 40-38-8z" fill="#f46622" />
        <path d="M26 30l32 6-6 42z" fill="#a92b8c" />
        <path d="M62 4L52 78M26 30l70 14" stroke="#7a4a2b" strokeWidth="2.5" />
        <path d="M52 78c-10 14 10 20 0 34s10 20-1 34" fill="none" stroke="#e2573a" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M46 92l14 5M44 112l16-3M44 132l15 4" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** Sun by day, a full moon by night. */
export function Sky({ time }: { readonly time: SkyTime }) {
  return (
    <div aria-hidden="true" className="sky">
      <svg className="sky-disc" focusable="false" viewBox="0 0 80 80">
        {time === "malam" ? (
          <>
            <circle cx="40" cy="40" r="26" fill="#ffe9a8" />
            <path d="M31 30a5 5 0 1 0 .1 0zM47 46a7 7 0 1 0 .1 0zM51 28a3 3 0 1 0 .1 0z" fill="#f2cf7c" />
          </>
        ) : (
          <>
            <g className="sky-rays">
              <path
                d="M40 5v9M40 66v9M5 40h9M66 40h9M15 15l7 7M58 58l7 7M15 65l7-7M58 22l7-7"
                stroke="#ffc21f"
                strokeLinecap="round"
                strokeWidth="6"
              />
            </g>
            <circle cx="40" cy="40" r="20" fill="#ffd23f" />
          </>
        )}
      </svg>
      <SkyCloud className="is-first" />
      <SkyCloud className="is-second" />
      <SkyCloud className="is-third" />
      {time !== "malam" && <Kite />}
    </div>
  );
}

/** Trees and a fence, seen beside the house on wider screens. */
export function Yard() {
  return (
    <div aria-hidden="true" className="yard">
      <svg className="yard-tree is-left" focusable="false" viewBox="0 0 150 200">
        <path d="M70 200c3-34-2-58-4-84M68 150c12-8 20-16 26-30" fill="none" stroke="#7a4a2b" strokeLinecap="round" strokeWidth="13" />
        <g className="yard-crown">
          <path d="M16 90C2 62 22 34 50 36 62 10 102 10 114 34c26 2 36 32 20 52-10 16-34 22-50 12-20 16-58 12-68-8z" fill="#4b9a60" />
          <path d="M30 88c14 10 36 8 50-4 16 8 40 2 48-10 4 20-22 34-44 24-20 14-52 8-54-10z" fill="#2f7d4a" opacity=".5" />
          <circle cx="52" cy="62" r="6" fill="#f46622" />
          <circle cx="92" cy="50" r="6" fill="#f46622" />
          <circle cx="104" cy="78" r="6" fill="#f46622" />
        </g>
      </svg>
      <svg className="yard-tree is-right" focusable="false" viewBox="0 0 150 200">
        <path d="M76 200v-70" stroke="#7a4a2b" strokeLinecap="round" strokeWidth="12" />
        <g className="yard-crown">
          <path d="M76 20c34 0 52 30 46 62-5 28-26 44-46 44s-41-16-46-44c-6-32 12-62 46-62z" fill="#6fbd82" />
          <path d="M76 20c34 0 52 30 46 62-5 28-26 44-46 44 26-22 32-66 0-106z" fill="#2f7d4a" opacity=".35" />
        </g>
      </svg>
      <svg className="yard-fence" focusable="false" preserveAspectRatio="xMinYMax slice" viewBox="0 0 400 60">
        {Array.from({ length: 14 }, (_, index) => (
          <path d={`M${index * 30 + 4} 60V16l8-10 8 10v44z`} fill="#fff" key={index} />
        ))}
        <path d="M0 26h400M0 44h400" stroke="#fff" strokeWidth="6" />
      </svg>
    </div>
  );
}
