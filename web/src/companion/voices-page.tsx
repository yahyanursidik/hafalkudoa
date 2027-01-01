import { useState } from "react";
import { Link } from "react-router";

import { voicePath } from "../app/routes.js";
import { HomeScreenNote } from "../components/home-screen-note.js";
import { useProgress } from "../components/progress-provider.js";
import { useDuaIndex } from "../components/use-dua-index.js";
import { usePage } from "../components/use-page.js";
import type { PublicDuaDetail } from "../content/dua-api.js";
import { modeNames, pathFor } from "../content/lessons.js";
import { useRecordedDua } from "../voice/use-recorded-dua.js";
import { BackToCompanion, PageHeading } from "./companion-parts.js";

function VoiceRows({ items, recorded }: { readonly items: readonly PublicDuaDetail[]; readonly recorded: ReadonlySet<string> }) {
  return (
    <ul className="companion-dua-list">
      {items.map((dua) => {
        const hasVoice = recorded.has(dua.id);
        return (
          <li key={dua.id}>
            <span className="companion-dua-name">
              <strong>{dua.title}</strong>
              <small>{hasVoice ? "Sudah direkam" : "Belum direkam"}</small>
            </span>
            <Link className={`plain-button${hasVoice ? "" : " is-main"}`} to={voicePath(dua.id)}>
              {hasVoice ? "Buka" : "Rekam"}
              <span className="visually-hidden"> {dua.title}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function VoicesPage() {
  const { child } = useProgress();
  const index = useDuaIndex();
  const recorded = useRecordedDua();
  const heading = usePage("Rekam suara");
  const [search, setSearch] = useState("");

  const isReady = index.status === "ready" && recorded !== null && child !== undefined;
  const path = isReady ? pathFor(child.mode).flatMap((lesson) => index.byExternalId.get(lesson.externalId) ?? []) : [];
  const query = search.trim().toLocaleLowerCase("id");
  const others = isReady
    ? index.items.filter(
        (dua) =>
          !path.includes(dua) && (query ? dua.title.toLocaleLowerCase("id").includes(query) : recorded.has(dua.id)),
      )
    : [];
  const count = path.filter((dua) => recorded?.has(dua.id)).length;

  return (
    <article className="companion">
      <BackToCompanion />
      <PageHeading heading={heading} title="Rekam suara">
        <p>
          Anak paling mudah menirukan suara yang dikenalnya. Bacakan doanya sekali, lalu tombol Dengar memutar suara itu.
          Rekaman hanya tersimpan di perangkat ini.
        </p>
      </PageHeading>
      <HomeScreenNote className="companion-warning" />

      {index.status === "error" && (
        <p className="companion-warning" role="alert">
          Daftar doa belum bisa dimuat.{" "}
          <button className="plain-button" onClick={index.retry} type="button">Coba lagi</button>
        </p>
      )}
      {!isReady && index.status !== "error" && <p role="status">Memuat daftar doa…</p>}
      {isReady && (
        <>
          <section aria-labelledby="voices-path" className="companion-section">
            <h2 id="voices-path">Jalur {modeNames[child.mode].name}</h2>
            <p>{count} dari {path.length} doa sudah direkam.</p>
            <VoiceRows items={path} recorded={recorded} />
          </section>
          <section aria-labelledby="voices-other" className="companion-section">
            <h2 id="voices-other">Doa lain</h2>
            <label className="companion-field">
              <span>Cari judul doa</span>
              <input onChange={(event) => setSearch(event.target.value)} type="search" value={search} />
            </label>
            {others.length > 0 ? (
              <VoiceRows items={others.slice(0, 20)} recorded={recorded} />
            ) : (
              <p className="companion-small">{query ? "Tidak ada judul yang cocok." : "Ketik judulnya untuk merekam doa di luar jalur."}</p>
            )}
            {others.length > 20 && <p className="companion-small">Masih ada {others.length - 20} doa lain. Ketik judul yang lebih lengkap.</p>}
          </section>
        </>
      )}
    </article>
  );
}
