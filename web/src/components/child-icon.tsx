import type { CSSProperties } from "react";

import type { LampLevel } from "../content/progress.js";

export type ChildIconName = "rumah" | "info" | "kunci" | "suara" | "lanjut" | "ulang" | "cek" | "tutup" | "anak" | "rak" | "mikrofon" | "berhenti" | "keluar";

const shapes: Readonly<Record<ChildIconName, string>> = {
  rumah: "M3 11.5 12 4l9 7.5M6 10v10h12V10",
  info: "M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19ZM12 11v6M12 7.2v.1",
  kunci: "M7.5 11h9a2.5 2.5 0 0 1 2.5 2.5v5a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 18.5v-5A2.5 2.5 0 0 1 7.5 11ZM8 11V8a4 4 0 0 1 8 0v3",
  suara: "M4 9.5v5h3.5L13 19V5L7.5 9.5zM16.5 9a4.5 4.5 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11",
  lanjut: "M4 12h15M13 5.5l6.5 6.5-6.5 6.5",
  ulang: "M19.5 12a7.5 7.5 0 1 1-2.3-5.4M19.5 3v4.5H15",
  cek: "M4 12.5 9.5 18 20 6.5",
  tutup: "M6 6l12 12M18 6 6 18",
  anak: "M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM3 20c.5-3.6 2.8-5.5 6-5.5s5.5 1.9 6 5.5M16 11a3 3 0 1 0-1-5.8M17 14.6c2.2.400 3.6 2.2 4 5.4",
  rak: "M4 20h16M6 20V7h3.5v13M9.5 20V4H13v16M14.5 8.5l3.3-.9L20.5 19",
  mikrofon: "M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3ZM6 11a6 6 0 0 0 12 0M12 17v4M8.5 21h7",
  keluar: "M13.5 4H6v16h7.5M10.5 12H21M17 8l4 4-4 4",
  berhenti: "M7.5 5.5h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z",
};

export function ChildIcon({ name }: { readonly name: ChildIconName }) {
  return (
    <svg aria-hidden="true" className="child-icon" focusable="false" viewBox="0 0 24 24">
      <path d={shapes[name]} />
    </svg>
  );
}

/** A lamp stands for one doa: off, glowing after practice, bright once memorised. */
export function LampIcon({ level }: { readonly level: LampLevel }) {
  return (
    <svg aria-hidden="true" className="lamp-icon" data-lamp={level} focusable="false" viewBox="0 0 24 26">
      <g className="lamp-icon-rays">
        <path d="M12 2.5V.8M4.6 5.2 3.3 3.9M19.4 5.2l1.3-1.3" />
      </g>
      <path className="lamp-icon-shade" d="M9.2 18c0-2.6-3.9-3.7-3.9-7.8a6.7 6.7 0 0 1 13.4 0c0 4.1-3.9 5.2-3.9 7.8z" />
      <path className="lamp-icon-stand" d="M9.6 21.2h4.8M10.9 24.2h2.2" />
    </svg>
  );
}

const partShapes = [
  <circle cx="12" cy="12" key="circle" r="10" />,
  <path d="M12 2 23 21.5H1z" key="triangle" />,
  <rect height="19" key="square" rx="2" width="19" x="2.5" y="2.5" />,
  <path d="M7.5 1.5h9L22.5 12l-6 10.5h-9L1.5 12z" key="hexagon" />,
];

/** Shape and colour together mark a part, so neither has to carry it alone. */
export function PartShape({ index }: { readonly index: number }) {
  return (
    <svg aria-hidden="true" className="part-shape" focusable="false" viewBox="0 0 24 24">
      {partShapes[index % partShapes.length]}
    </svg>
  );
}

export function partStyle(index: number): CSSProperties {
  return { "--part": `var(--part-${(index % partShapes.length) + 1})` } as CSSProperties;
}
