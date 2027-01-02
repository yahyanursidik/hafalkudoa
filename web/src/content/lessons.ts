/**
 * The house and its two learning paths.
 *
 * Everything here is editorial: where a doa lives in the house, which picture
 * stands for its moment, and the order a child meets them. The doa itself,
 * its translation, and its source always come from the shipped catalogue.
 */

export const placeIds = ["tidur", "keluarga", "mandi", "makan", "pintu", "halaman"] as const;
export type PlaceId = (typeof placeIds)[number];

export const placeNames: Readonly<Record<PlaceId, string>> = {
  tidur: "Kamar tidur",
  keluarga: "Ruang keluarga",
  mandi: "Kamar mandi",
  makan: "Ruang makan",
  pintu: "Pintu depan",
  halaman: "Halaman",
};

export function isPlaceId(value: string | undefined): value is PlaceId {
  return placeIds.some((place) => place === value);
}

/** PAUD learns by ear with a companion; SD awal starts to read. */
export const learningModes = ["paud", "sd"] as const;
export type LearningMode = (typeof learningModes)[number];

export const modeNames: Readonly<Record<LearningMode, { readonly name: string; readonly ages: string }>> = {
  paud: { name: "PAUD", ages: "3–6 tahun" },
  sd: { name: "SD awal", ages: "6–9 tahun" },
};

/** One picture per reading moment. Objects and places only, never people or animals. */
export const pictureIds = [
  "malam",
  "pagi",
  "baju",
  "lepasbaju",
  "buku",
  "orangtua",
  "tisu",
  "hadiah",
  "balok",
  "jam",
  "adzan",
  "berkumpul",
  "wudhu",
  "handuk",
  "keluarmandi",
  "masukmandi",
  "makan",
  "susu",
  "piringkosong",
  "sisamakan",
  "masukrumah",
  "salam",
  "keluarrumah",
  "kendaraan",
  "hujan",
  "angin",
] as const;
export type PictureId = (typeof pictureIds)[number];

type LessonBase = {
  /** Number of the doa in the catalogue. */
  readonly externalId: string;
  readonly place: PlaceId;
  readonly picture: PictureId;
  /** Short name on a button. */
  readonly label: string;
  /** Completes "Ini doa …" and "Dibaca …". */
  readonly moment: string;
};

export type PaudLesson = LessonBase & {
  readonly mode: "paud";
  /** What the companion asks while the child looks at three pictures. */
  readonly question: string;
  /** Pictures that do not belong to this doa. */
  readonly decoys: readonly [PictureId, PictureId];
  /** Completes "Ajak anak mengucapkannya …". */
  readonly practice: string;
};

export type SdLesson = LessonBase & {
  readonly mode: "sd";
  /** One sentence that opens the lesson. */
  readonly intro: string;
  /** One sentence that sends the doa into real life. */
  readonly practice: string;
  /**
   * The catalogue translation cut to match the chunks. Joined together it is
   * the translation, letter for letter: a test holds us to that.
   */
  readonly meanings: readonly string[];
};

export type Lesson = PaudLesson | SdLesson;

const whenQuestion = "Kapan kita mengucapkan ini?";

export const paudPath: readonly PaudLesson[] = [
  {
    mode: "paud",
    externalId: "135",
    place: "makan",
    picture: "makan",
    label: "Sebelum makan",
    moment: "sebelum makan",
    question: whenQuestion,
    decoys: ["hujan", "malam"],
    practice: "sebelum makan nanti",
  },
  {
    mode: "paud",
    externalId: "129",
    place: "pintu",
    picture: "masukrumah",
    label: "Masuk rumah",
    moment: "saat masuk rumah",
    question: whenQuestion,
    decoys: ["tisu", "hujan"],
    practice: "saat masuk rumah nanti",
  },
  {
    mode: "paud",
    externalId: "10",
    place: "mandi",
    picture: "wudhu",
    label: "Sebelum wudhu",
    moment: "sebelum wudhu",
    question: whenQuestion,
    decoys: ["tisu", "malam"],
    practice: "sebelum wudhu nanti",
  },
  {
    mode: "paud",
    externalId: "128",
    place: "pintu",
    picture: "keluarrumah",
    label: "Keluar rumah",
    moment: "saat keluar rumah",
    question: whenQuestion,
    decoys: ["malam", "makan"],
    practice: "saat keluar rumah nanti",
  },
  {
    mode: "paud",
    externalId: "189",
    place: "keluarga",
    picture: "tisu",
    label: "Setelah bersin",
    moment: "setelah bersin",
    question: whenQuestion,
    decoys: ["masukrumah", "hujan"],
    practice: "begitu selesai bersin",
  },
  {
    mode: "paud",
    externalId: "2",
    place: "tidur",
    picture: "malam",
    label: "Sebelum tidur",
    moment: "sebelum tidur",
    question: whenQuestion,
    decoys: ["makan", "hujan"],
    practice: "sebelum tidur nanti malam",
  },
  {
    mode: "paud",
    externalId: "138",
    place: "makan",
    picture: "susu",
    label: "Minum susu",
    moment: "saat minum susu",
    question: whenQuestion,
    decoys: ["hujan", "baju"],
    practice: "saat minum susu nanti",
  },
  {
    mode: "paud",
    externalId: "95",
    place: "keluarga",
    picture: "buku",
    label: "Memohon ilmu",
    moment: "saat akan belajar",
    question: whenQuestion,
    decoys: ["wudhu", "makan"],
    practice: "saat akan belajar",
  },
  {
    mode: "paud",
    externalId: "20",
    place: "halaman",
    picture: "hujan",
    label: "Saat hujan",
    moment: "saat hujan turun",
    question: whenQuestion,
    decoys: ["malam", "buku"],
    practice: "saat hujan turun",
  },
  {
    mode: "paud",
    externalId: "130",
    place: "pintu",
    picture: "salam",
    label: "Memberi salam",
    moment: "saat masuk rumah dan bertemu keluarga",
    question: whenQuestion,
    decoys: ["makan", "malam"],
    practice: "saat masuk rumah dan bertemu keluarga",
  },
  {
    mode: "paud",
    externalId: "9",
    place: "mandi",
    picture: "keluarmandi",
    label: "Keluar kamar mandi",
    moment: "saat keluar kamar mandi",
    question: whenQuestion,
    decoys: ["buku", "makan"],
    practice: "saat keluar kamar mandi",
  },
  {
    mode: "paud",
    externalId: "191",
    place: "keluarga",
    picture: "hadiah",
    label: "Ada yang berbuat baik",
    moment: "untuk orang yang berbuat baik kepada kita",
    question: whenQuestion,
    decoys: ["wudhu", "malam"],
    practice: "saat ada yang berbuat baik kepadanya",
  },
  {
    mode: "paud",
    externalId: "68",
    place: "keluarga",
    picture: "orangtua",
    label: "Untuk orang tua",
    moment: "untuk ayah dan ibu",
    question: "Untuk siapa doa ini?",
    decoys: ["hujan", "makan"],
    practice: "untuk ayah dan ibunya",
  },
  {
    mode: "paud",
    externalId: "6",
    place: "tidur",
    picture: "pagi",
    label: "Bangun tidur",
    moment: "saat bangun tidur",
    question: whenQuestion,
    decoys: ["hujan", "makan"],
    practice: "besok pagi, begitu bangun tidur",
  },
  {
    mode: "paud",
    externalId: "8",
    place: "mandi",
    picture: "masukmandi",
    label: "Masuk kamar mandi",
    moment: "saat akan masuk kamar mandi",
    question: whenQuestion,
    decoys: ["makan", "buku"],
    practice: "sebelum masuk kamar mandi nanti",
  },
  {
    mode: "paud",
    externalId: "14",
    place: "tidur",
    picture: "lepasbaju",
    label: "Melepas baju",
    moment: "saat melepas baju",
    question: whenQuestion,
    decoys: ["hujan", "susu"],
    practice: "saat melepas baju nanti",
  },
  {
    mode: "paud",
    externalId: "18",
    place: "halaman",
    picture: "angin",
    label: "Saat angin ribut",
    moment: "saat angin ribut, halilintar, dan hujan",
    question: whenQuestion,
    decoys: ["makan", "buku"],
    practice: "kalau nanti ada angin ribut",
  },
  {
    mode: "paud",
    externalId: "139",
    place: "makan",
    picture: "piringkosong",
    label: "Setelah makan",
    moment: "setelah makan",
    question: whenQuestion,
    decoys: ["malam", "tisu"],
    practice: "setelah makan nanti",
  },
  {
    mode: "paud",
    externalId: "12",
    place: "tidur",
    picture: "baju",
    label: "Memakai baju",
    moment: "saat memakai baju",
    question: whenQuestion,
    decoys: ["piringkosong", "hujan"],
    practice: "saat memakai baju nanti",
  },
  {
    mode: "paud",
    externalId: "11",
    place: "mandi",
    picture: "handuk",
    label: "Setelah wudhu",
    moment: "setelah wudhu",
    question: whenQuestion,
    decoys: ["buku", "malam"],
    practice: "setelah wudhu berikutnya",
  },
];

export const sdPath: readonly SdLesson[] = [
  {
    mode: "sd",
    externalId: "128",
    place: "pintu",
    picture: "keluarrumah",
    label: "Keluar rumah",
    moment: "saat keluar rumah",
    intro: "Dibaca saat keluar rumah.",
    practice: "Ucapkan saat keluar rumah nanti.",
    meanings: [
      "Dengan nama Allah,",
      "aku bertawakkal kepada Allah,",
      "tiada daya dan kekuatan kecuali dengan pertolongan Allah.",
    ],
  },
  {
    mode: "sd",
    externalId: "135",
    place: "makan",
    picture: "makan",
    label: "Sebelum makan",
    moment: "sebelum makan",
    intro: "Dibaca sebelum makan.",
    practice: "Ucapkan sebelum makan nanti.",
    meanings: ["Dengan nama Allah."],
  },
  {
    mode: "sd",
    externalId: "138",
    place: "makan",
    picture: "susu",
    label: "Minum susu",
    moment: "saat minum susu",
    intro: "Dibaca saat minum susu.",
    practice: "Ucapkan saat minum susu nanti.",
    meanings: ["Ya Allah, berkahilah kami padanya,", "dan tambahkanlah kepada kami darinya."],
  },
  {
    mode: "sd",
    externalId: "2",
    place: "tidur",
    picture: "malam",
    label: "Sebelum tidur",
    moment: "sebelum tidur",
    intro: "Dibaca sebelum tidur.",
    practice: "Ucapkan sebelum tidur nanti malam.",
    meanings: ["Dengan Nama-Mu ya Allah, aku mati dan aku hidup."],
  },
  {
    mode: "sd",
    externalId: "129",
    place: "pintu",
    picture: "masukrumah",
    label: "Masuk rumah",
    moment: "saat masuk rumah",
    intro: "Dibaca saat masuk rumah.",
    practice: "Ucapkan saat masuk rumah nanti.",
    meanings: ["Dengan nama Allah."],
  },
  {
    mode: "sd",
    externalId: "197",
    place: "keluarga",
    picture: "balok",
    label: "Saat marah",
    moment: "saat marah",
    intro: "Dibaca saat marah.",
    practice: "Ingat doa ini kalau nanti kamu marah.",
    meanings: ["Aku berlindung kepada Allah", "dari godaan syaitan yang terkutuk."],
  },
  {
    mode: "sd",
    externalId: "130",
    place: "pintu",
    picture: "salam",
    label: "Memberi salam",
    moment: "saat masuk rumah dan bertemu keluarga",
    intro: "Dibaca saat masuk rumah dan bertemu keluarga.",
    practice: "Ucapkan saat masuk rumah dan bertemu keluarga.",
    meanings: ["Semoga keselamatan atas kalian."],
  },
  {
    mode: "sd",
    externalId: "10",
    place: "mandi",
    picture: "wudhu",
    label: "Sebelum wudhu",
    moment: "sebelum wudhu",
    intro: "Dibaca sebelum wudhu.",
    practice: "Ucapkan sebelum wudhu berikutnya.",
    meanings: ["Dengan nama Allah (aku berwudhu)."],
  },
  {
    mode: "sd",
    externalId: "95",
    place: "keluarga",
    picture: "buku",
    label: "Memohon ilmu",
    moment: "saat akan belajar",
    intro: "Dibaca saat akan belajar.",
    practice: "Ucapkan saat akan belajar nanti.",
    meanings: ["Wahai Rabb-ku, tambahkanlah ilmu kepadaku. (QS. Thaha [20]: 114)."],
  },
  {
    mode: "sd",
    externalId: "7",
    place: "tidur",
    picture: "pagi",
    label: "Bangun tidur",
    moment: "saat bangun tidur",
    intro: "Dibaca saat bangun tidur.",
    practice: "Ucapkan besok pagi, begitu bangun tidur.",
    meanings: [
      "Segala puji bagi Allah yang telah memberikan kesehatan",
      "pada jasadku",
      "dan mengembalikan ruhku kepadaku",
      "serta mengizinkanku untuk berdzikir kepadaNya.",
    ],
  },
  {
    mode: "sd",
    externalId: "189",
    place: "keluarga",
    picture: "tisu",
    label: "Setelah bersin",
    moment: "setelah bersin",
    intro: "Dibaca setelah bersin.",
    practice: "Ucapkan begitu selesai bersin.",
    meanings: ["Segala puji bagi Allah."],
  },
  {
    mode: "sd",
    externalId: "9",
    place: "mandi",
    picture: "keluarmandi",
    label: "Keluar kamar mandi",
    moment: "saat keluar kamar mandi",
    intro: "Dibaca saat keluar kamar mandi.",
    practice: "Ucapkan saat keluar kamar mandi nanti.",
    meanings: ["Aku minta ampun kepadaMu."],
  },
  {
    mode: "sd",
    externalId: "11",
    place: "mandi",
    picture: "handuk",
    label: "Setelah wudhu",
    moment: "setelah wudhu",
    intro: "Dibaca setelah wudhu.",
    practice: "Ucapkan setelah wudhu berikutnya.",
    meanings: [
      "Aku bersaksi, bahwa tidak ada sesembahan yang berhak disembah kecuali Allah,",
      "Yang Maha Esa dan tiada sekutu bagiNya.",
      "Aku bersaksi, bahwa Muhammad adalah",
      "hamba dan utusanNya.",
    ],
  },
  {
    mode: "sd",
    externalId: "20",
    place: "halaman",
    picture: "hujan",
    label: "Saat hujan",
    moment: "saat hujan turun",
    intro: "Dibaca saat hujan turun.",
    practice: "Ucapkan saat hujan turun.",
    meanings: ["Ya Allah, turunkanlah hujan yang bermanfaat (untuk manusia, tanaman dan binatang)."],
  },
  {
    mode: "sd",
    externalId: "8",
    place: "mandi",
    picture: "masukmandi",
    label: "Masuk kamar mandi",
    moment: "saat akan masuk kamar mandi",
    intro: "Dibaca saat akan masuk kamar mandi.",
    practice: "Ucapkan sebelum kamu masuk kamar mandi nanti.",
    meanings: [
      "Dengan nama Allah.",
      "Ya Allah, sesungguhnya aku berlindung kepadaMu",
      "dari godaan setan laki-laki dan perempuan.",
    ],
  },
  {
    mode: "sd",
    externalId: "139",
    place: "makan",
    picture: "piringkosong",
    label: "Setelah makan",
    moment: "setelah makan",
    intro: "Dibaca setelah makan.",
    practice: "Ucapkan setelah makan nanti.",
    meanings: [
      "Segala puji bagi Allah yang telah memberiku makanan",
      "ini, dan memberi rezeki kepadaku,",
      "tanpa daya",
      "dan kekuatan dariku.",
    ],
  },
  {
    mode: "sd",
    externalId: "191",
    place: "keluarga",
    picture: "hadiah",
    label: "Ada yang berbuat baik",
    moment: "untuk orang yang berbuat baik kepada kita",
    intro: "Diucapkan untuk orang yang berbuat baik kepada kita.",
    practice: "Ucapkan saat ada yang berbuat baik kepadamu.",
    meanings: ["Semoga Allah membalasmu dengan kebaikan."],
  },
  {
    mode: "sd",
    externalId: "12",
    place: "tidur",
    picture: "baju",
    label: "Memakai baju",
    moment: "saat memakai baju",
    intro: "Dibaca saat memakai baju.",
    practice: "Ucapkan saat memakai baju nanti.",
    meanings: [
      "Segala puji bagi Allah yang memberi pakaian",
      "ini kepadaku sebagai rezeki dariNya",
      "tanpa daya",
      "dan kekuatan dariku.",
    ],
  },
  {
    mode: "sd",
    externalId: "68",
    place: "keluarga",
    picture: "orangtua",
    label: "Untuk orang tua",
    moment: "untuk ayah dan ibu",
    intro: "Dibaca untuk ayah dan ibu.",
    practice: "Doakan ayah dan ibumu hari ini.",
    meanings: [
      "Wahai Tuhanku, kasihilah mereka keduanya,",
      "sebagaimana mereka berdua telah mendidik aku waktu kecil.",
    ],
  },
  {
    mode: "sd",
    externalId: "14",
    place: "tidur",
    picture: "lepasbaju",
    label: "Melepas baju",
    moment: "saat melepas baju",
    intro: "Dibaca saat melepas baju.",
    practice: "Ucapkan saat melepas baju nanti.",
    meanings: ["Dengan nama Allah (aku meletakkan baju)."],
  },
  {
    mode: "sd",
    externalId: "18",
    place: "halaman",
    picture: "angin",
    label: "Saat angin ribut",
    moment: "saat angin ribut, halilintar, dan hujan",
    intro: "Dibaca saat angin ribut, halilintar, dan hujan.",
    practice: "Ingat doa ini kalau nanti ada angin ribut.",
    meanings: [
      "Ya Allah, sesungguhnya aku mohon kepadaMu kebaikan angin ini,",
      "dan aku berlindung kepadaMu dari kejelekannya",
    ],
  },
  {
    mode: "sd",
    externalId: "136",
    place: "makan",
    picture: "sisamakan",
    label: "Lupa berdoa dulu",
    moment: "saat lupa berdoa sebelum makan",
    intro: "Dibaca kalau lupa berdoa sebelum makan.",
    practice: "Ingat doa ini kalau nanti kamu lupa.",
    meanings: ["Dengan nama Allah pada awal dan akhirnya."],
  },
  {
    mode: "sd",
    externalId: "134",
    place: "keluarga",
    picture: "adzan",
    label: "Setelah adzan",
    moment: "setelah mendengar adzan",
    intro: "Dibaca setelah mendengar adzan.",
    practice: "Ucapkan setelah mendengar adzan nanti.",
    meanings: [
      "Ya Allah, Tuhan Pemilik panggilan yang sempurna (adzan) ini",
      "dan shalat (wajib) yang didirikan.",
      "Berilah kepada Muhammad Al-Wasilah (derajat di Surga, yang tidak akan diberikan selain kepada Nabi) dan fadhilah.",
      "Dan bangkitkanlah beliau sehingga bisa menempati maqam (kedudukan) terpuji yang telah Engkau janjikan.",
    ],
  },
  {
    mode: "sd",
    externalId: "172",
    place: "keluarga",
    picture: "jam",
    label: "Sapu jagad",
    moment: "kapan saja saat berdoa",
    intro: "Bisa dibaca kapan saja saat berdoa.",
    practice: "Ucapkan saat kamu berdoa nanti.",
    meanings: [
      "Ya Tuhan kami, berilah kami",
      "kebaikan di dunia,",
      "dan kebaikan di akhirat,",
      "dan peliharalah kami dari siksa neraka. (Al-Baqarah [2]: 201).",
    ],
  },
  {
    mode: "sd",
    externalId: "214",
    place: "keluarga",
    picture: "berkumpul",
    label: "Selesai berkumpul",
    moment: "saat selesai berkumpul",
    intro: "Dibaca saat selesai berkumpul dan akan berpisah.",
    practice: "Ucapkan saat selesai berkumpul nanti.",
    meanings: [
      "Maha Suci Engkau ya Allah, aku memuji-Mu.",
      "Aku bersaksi bahwa tidak ada sesembahan yang berhak disembah kecuali Engkau,",
      "aku minta ampun dan bertaubat kepada-Mu.",
    ],
  },
  {
    mode: "sd",
    externalId: "48",
    place: "pintu",
    picture: "kendaraan",
    label: "Naik kendaraan",
    moment: "saat naik kendaraan",
    intro: "Dibaca saat naik kendaraan.",
    practice: "Ucapkan saat naik kendaraan nanti.",
    meanings: [
      "Dengan nama Allah,",
      "segala puji bagi Allah,",
      "(Maha Suci Tuhan yang menundukkan kendaraan ini untuk kami,",
      "padahal kami sebelumnya tidak mampu menguasainya.",
      "Dan sesungguhnya kami akan kembali kepada Tuhan kami (di hari Kiamat)).",
      "Segala puji bagi Allah (3x),",
      "Allah Maha Besar (3x),",
      "Maha Suci Engkau ya Allah,",
      "sesungguhnya aku menganiaya diriku,",
      "maka ampunilah aku.",
      "Sesungguhnya tidak ada yang mengampuni dosa-dosa kecuali Engkau.",
    ],
  },
];

/** The same words open three moments of a child's day. */
export const sameOpeningIds = ["135", "129", "10"] as const;

export function pathFor(mode: LearningMode): readonly Lesson[] {
  return mode === "paud" ? paudPath : sdPath;
}

export function lessonFor(mode: LearningMode, externalId: string): Lesson | undefined {
  return pathFor(mode).find((lesson) => lesson.externalId === externalId);
}

/** Lessons of one room, in learning order. */
export function lessonsIn(mode: LearningMode, place: PlaceId): readonly Lesson[] {
  return pathFor(mode).filter((lesson) => lesson.place === place);
}
