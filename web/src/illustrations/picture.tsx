import type { ReactNode } from "react";

import type { PictureId } from "../content/lessons.js";
import type { LampLevel } from "../content/progress.js";
import { Handuk, KeluarMandi, MasukMandi, Wudhu } from "./bathroom.js";
import { Baju, BedroomLamp, LepasBaju, Malam, Pagi } from "./bedroom.js";
import { Makan, PiringKosong, SisaMakan, Susu } from "./dining-room.js";
import { Kendaraan, KeluarRumah, MasukRumah, Salam } from "./front-door.js";
import { Angin, Hujan } from "./garden.js";
import { Adzan, Balok, Berkumpul, Buku, Hadiah, Jam, OrangTua, Tisu } from "./living-room.js";
import { FloorLamp, GardenLamp, PendantLamp, WallLamp } from "./parts.js";
import "../styles/pictures.css";

type Drawing = {
  readonly scene: () => ReactNode;
  readonly lamp: () => ReactNode;
  /** What a picture shows, for anyone who cannot see it. */
  readonly alt: string;
};

const floorLamp = () => <FloorLamp x={178} />;
const tableLight = () => <PendantLamp x={84} drop={30} size={1.05} />;

const drawings: Readonly<Record<PictureId, Drawing>> = {
  malam: { scene: Malam, lamp: BedroomLamp, alt: "Tempat tidur, bulan purnama di jendela" },
  pagi: { scene: Pagi, lamp: BedroomLamp, alt: "Selimut terlipat, matahari di jendela, jam di rak" },
  baju: { scene: Baju, lamp: BedroomLamp, alt: "Lemari terbuka dengan baju di gantungan" },
  lepasbaju: { scene: LepasBaju, lamp: BedroomLamp, alt: "Gantungan kosong dan baju di keranjang cucian" },
  buku: { scene: Buku, lamp: floorLamp, alt: "Buku terbuka di meja ruang keluarga" },
  orangtua: { scene: OrangTua, lamp: floorLamp, alt: "Dua kursi besar dan satu bangku kecil" },
  tisu: { scene: Tisu, lamp: floorLamp, alt: "Kotak tisu di meja ruang keluarga" },
  hadiah: { scene: Hadiah, lamp: floorLamp, alt: "Kotak hadiah berpita di meja" },
  balok: { scene: Balok, lamp: floorLamp, alt: "Menara balok mainan yang roboh" },
  jam: { scene: Jam, lamp: floorLamp, alt: "Jam dinding besar yang jarumnya berputar" },
  adzan: { scene: Adzan, lamp: floorLamp, alt: "Radio yang berbunyi, sajadah sudah digelar di depannya" },
  berkumpul: { scene: Berkumpul, lamp: () => <PendantLamp x={164} drop={34} size={0.82} />, alt: "Meja rendah dengan cangkir dan bantal duduk yang sudah kosong" },
  wudhu: { scene: Wudhu, lamp: () => <PendantLamp x={130} drop={14} size={0.6} />, alt: "Air keran mengalir ke ember, gayung di sampingnya" },
  handuk: { scene: Handuk, lamp: () => <PendantLamp x={106} drop={16} size={0.6} />, alt: "Keran sudah ditutup, handuk tergantung" },
  keluarmandi: { scene: KeluarMandi, lamp: () => <WallLamp x={12} y={34} />, alt: "Jejak kaki basah keluar dari kamar mandi" },
  masukmandi: { scene: MasukMandi, lamp: () => <WallLamp x={154} y={34} />, alt: "Pintu kamar mandi tertutup, sandal menunggu di depannya" },
  makan: { scene: Makan, lamp: tableLight, alt: "Sepiring nasi hangat di meja makan" },
  susu: { scene: Susu, lamp: () => <PendantLamp x={86} drop={22} size={0.86} />, alt: "Segelas susu di meja makan" },
  piringkosong: { scene: PiringKosong, lamp: tableLight, alt: "Piring yang sudah kosong dengan sendoknya" },
  sisamakan: { scene: SisaMakan, lamp: tableLight, alt: "Nasi di piring sudah termakan sebagian, sendok terangkat" },
  masukrumah: { scene: MasukRumah, lamp: () => <WallLamp x={156} y={34} />, alt: "Pintu depan terbuka, rumah terlihat hangat di dalam" },
  salam: { scene: Salam, lamp: () => <WallLamp x={156} y={34} />, alt: "Dua balon ucapan bersahutan di pintu rumah, sandal keluarga berjajar" },
  keluarrumah: { scene: KeluarRumah, lamp: () => <WallLamp x={160} y={30} />, alt: "Tas dan sepatu di dekat pintu, jalan terlihat di luar" },
  kendaraan: { scene: Kendaraan, lamp: () => <GardenLamp x={180} base={128} top={34} />, alt: "Mobil kecil berjalan di jalan raya" },
  hujan: { scene: Hujan, lamp: () => <GardenLamp x={178} />, alt: "Hujan turun di halaman, ada genangan air" },
  angin: { scene: Angin, lamp: () => <GardenLamp x={179} />, alt: "Pohon tertiup angin kencang, kilat di awan gelap" },
};

export function pictureAlt(id: PictureId): string {
  return drawings[id].alt;
}

/** One light for every lamp, defined once for the whole page. */
export function PictureDefinitions() {
  return (
    <svg aria-hidden="true" className="picture-definitions" focusable="false">
      <defs>
        <radialGradient id="lamp-light">
          <stop offset="0" stopColor="#fff3c4" stopOpacity=".95" />
          <stop offset=".35" stopColor="#ffe28a" stopOpacity=".55" />
          <stop offset="1" stopColor="#ffd75e" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
}

export type PictureProps = {
  readonly id: PictureId;
  /** Pictures that only illustrate keep their lamp fully on. */
  readonly lamp?: LampLevel;
  /** Motion marks the one thing to look at, so it stays off elsewhere. */
  readonly isMoving?: boolean;
  readonly className?: string;
};

/** Decorative by design: the button or heading beside it says what it means. */
export function Picture({ id, lamp = 2, isMoving = false, className = "" }: PictureProps) {
  const { scene: Scene, lamp: Lamp } = drawings[id];
  return (
    <svg
      aria-hidden="true"
      className={`picture${isMoving ? " is-moving" : ""}${className ? ` ${className}` : ""}`}
      data-lamp={lamp}
      focusable="false"
      viewBox="0 0 200 176"
    >
      <Scene />
      <path className="picture-dusk" d="M-450-260h1100v684H-450z" />
      <Lamp />
    </svg>
  );
}
