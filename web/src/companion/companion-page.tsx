import type { ReactNode } from "react";
import { Link } from "react-router";

import { lessonPath, readerPath, routes } from "../app/routes.js";
import { houseFor, type HouseDua } from "../child/house.js";
import { lampWords } from "../child/scenes.js";
import { ChildIcon, LampIcon } from "../components/child-icon.js";
import { LearningIcon } from "../components/learning-icon.js";
import { useProgress } from "../components/progress-provider.js";
import { useDuaIndex } from "../components/use-dua-index.js";
import { useNow } from "../components/use-now.js";
import { usePage } from "../components/use-page.js";
import { modeNames, placeNames } from "../content/lessons.js";
import { childLabel, dayKey, describeDay, sessionsOn, summarize, type ChildRecord } from "../content/progress.js";
import { ConfirmButton, PageHeading } from "./companion-parts.js";

const sections: readonly { readonly to: string; readonly icon: ReactNode; readonly title: string; readonly about: string }[] = [
  { to: routes.voices, icon: <ChildIcon name="mikrofon" />, title: "Rekam suara", about: "Anak mendengar suara Ayah, Ibu, atau gurunya." },
  { to: routes.children, icon: <ChildIcon name="anak" />, title: "Anak dan jenjang", about: "Tambah anak, ganti nama, atau pindah jenjang." },
  { to: routes.settings, icon: <LearningIcon name="steps" />, title: "Pengaturan", about: "Ukuran huruf, target harian, dan data di perangkat." },
  { to: routes.catalogue, icon: <LearningIcon name="collection" />, title: "Semua doa", about: "225 doa dengan Arab, Latin, arti, dan sumbernya." },
];

function schedule(child: ChildRecord, item: HouseDua, today: string): string {
  const record = child.items[item.dua.id];
  if (!record) {
    return "Belum dilatih";
  }
  const words = lampWords[item.lamp];
  return `${words.charAt(0).toLocaleUpperCase("id")}${words.slice(1)} · diulang ${describeDay(record.dueOn, today).toLocaleLowerCase("id")}`;
}

function DuaRows({ child, items, today }: { readonly child: ChildRecord; readonly items: readonly HouseDua[]; readonly today: string }) {
  const { forget } = useProgress();
  return (
    <ul className="companion-dua-list">
      {items.map((item) => (
        <li key={item.dua.id}>
          <LampIcon level={item.lamp} />
          <span className="companion-dua-name">
            <Link to={readerPath(item.dua.id)}>{item.dua.title}</Link>
            <small>{schedule(child, item, today)}</small>
          </span>
          {child.items[item.dua.id] ? (
            <ConfirmButton
              confirmLabel="Hapus catatan"
              onConfirm={() => forget(item.dua.id)}
              question="Lampu doa ini padam lagi dan latihannya dimulai dari awal. Ini tidak bisa dibatalkan."
              title={`Hapus catatan “${item.dua.title}”?`}
            >
              Hapus<span className="visually-hidden"> catatan {item.dua.title}</span>
            </ConfirmButton>
          ) : (
            <Link className="plain-button" to={lessonPath(item.dua.id)}>
              Latih<span className="visually-hidden"> {item.dua.title}</span>
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}

export function CompanionPage() {
  const { child, isSaved, state } = useProgress();
  const index = useDuaIndex();
  const now = useNow();
  const heading = usePage("Area pendamping");

  if (!child) {
    return null;
  }

  const today = dayKey(now);
  const summary = summarize(child, now);
  const practised = sessionsOn(child, now);
  const house = index.status === "ready" ? houseFor(child, index) : undefined;

  return (
    <article className="companion">
      <PageHeading heading={heading} title="Area pendamping">
        <p>
          Sekarang belajar: <b>{childLabel(child, state.children)}</b>, jenjang {modeNames[child.mode].name}.
        </p>
      </PageHeading>

      {!isSaved && (
        <p className="companion-warning" role="status">
          Perangkat ini tidak mengizinkan penyimpanan, jadi catatan hilang saat halaman ditutup. Doa tetap bisa dibaca dan dilatih.
        </p>
      )}

      <nav aria-label="Bagian area pendamping">
        <ul className="companion-sections">
          {sections.map((section) => (
            <li key={section.to}>
              <Link to={section.to}>
                {section.icon}
                <span>
                  <strong>{section.title}</strong>
                  <small>{section.about}</small>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <section aria-labelledby="companion-summary" className="companion-section">
        <h2 id="companion-summary">Hari ini</h2>
        <p>
          {practised >= child.settings.dailyTarget
            ? `Sudah ${practised} latihan. Target hari ini tercapai.`
            : `Sudah ${practised} dari ${child.settings.dailyTarget} latihan. Satu latihan singkat saja sudah baik.`}
        </p>
        <dl className="companion-numbers">
          <div><dt>Sudah hafal</dt><dd>{summary.memorised}</dd></div>
          <div><dt>Sedang dihafal</dt><dd>{summary.learning}</dd></div>
          <div><dt>Perlu diulang</dt><dd>{summary.dueToday}</dd></div>
        </dl>
        <p className="companion-small">
          Doa disebut hafal setelah lancar di tiga hari yang berbeda. Kalau anak lupa, lampunya tidak padam. Doa itu hanya datang lagi besok.
        </p>
      </section>

      {index.status === "loading" && <p className="companion-small" role="status">Memuat daftar doa…</p>}
      {index.status === "error" && (
        <p className="companion-warning" role="alert">
          Daftar doa belum bisa dimuat. Periksa koneksi internet.{" "}
          <button className="plain-button" onClick={index.retry} type="button">Coba lagi</button>
        </p>
      )}
      {house && (
        <section aria-labelledby="companion-house" className="companion-section">
          <h2 id="companion-house">Doa di rumah ini</h2>
          {house.rooms.map(({ items, place }) => (
            <section aria-labelledby={`companion-${place}`} key={place}>
              <h3 id={`companion-${place}`}>{placeNames[place]}</h3>
              <DuaRows child={child} items={items} today={today} />
            </section>
          ))}
          {house.others.length > 0 && (
            <section aria-labelledby="companion-lain">
              <h3 id="companion-lain">Doa lain</h3>
              <DuaRows child={child} items={house.others} today={today} />
            </section>
          )}
        </section>
      )}
    </article>
  );
}
