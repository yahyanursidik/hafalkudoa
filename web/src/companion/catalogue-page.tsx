import { useState } from "react";
import { Link, useSearchParams } from "react-router";

import { readerPath } from "../app/routes.js";
import { lampWords } from "../child/scenes.js";
import { LampIcon } from "../components/child-icon.js";
import { LearningIcon } from "../components/learning-icon.js";
import { useProgress } from "../components/progress-provider.js";
import { useDuaIndex } from "../components/use-dua-index.js";
import { usePage } from "../components/use-page.js";
import { audienceFilters, audienceNames, findDua, isAudienceFilter, type AudienceFilter } from "../content/catalogue-view.js";
import { duaPageCount, paginateDua, type PublicDuaDetail } from "../content/dua-api.js";
import { lampFor } from "../content/progress.js";
import { BackToCompanion, Choices, PageHeading } from "./companion-parts.js";

const filterOptions = audienceFilters.map((value) => ({ value, label: audienceNames[value] }));
const difficultyNames = { 1: "mudah", 2: "sedang", 3: "panjang" } as const;

function about({ curation, group }: PublicDuaDetail): string {
  return curation ? `${curation.chapter} · ${difficultyNames[curation.difficulty]}` : (group ?? "");
}

/** Every doa there is, for the grown-up. A child never sees this list. */
export function CataloguePage() {
  const { child } = useProgress();
  const index = useDuaIndex();
  const heading = usePage("Semua doa");
  // The address remembers the list, so coming back from a doa opens the same one.
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get("cari") ?? "");
  const wanted = params.get("untuk");
  const audience: AudienceFilter = isAudienceFilter(wanted) ? wanted : "KIDS";

  const found = index.status === "ready" ? findDua(index.items, search, audience) : [];
  const pages = duaPageCount(found.length);
  const page = Math.min(Math.max(Number(params.get("hal")) || 1, 1), pages);

  const open = (next: { readonly cari?: string; readonly untuk?: AudienceFilter; readonly hal?: number }): void => {
    const { cari = search, hal = 1, untuk = audience } = next;
    setParams(
      { ...(cari && { cari }), ...(untuk !== "KIDS" && { untuk }), ...(hal > 1 && { hal: `${hal}` }) },
      { replace: true },
    );
  };
  const turn = (to: number): void => {
    open({ hal: to });
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  };

  return (
    <article className="companion">
      <BackToCompanion />
      <PageHeading heading={heading} title="Semua doa">
        <p>Setiap doa punya Arab, Latin, arti, dan sumbernya.</p>
      </PageHeading>

      <label className="companion-field">
        <span>Cari doa</span>
        <input
          onChange={(event) => {
            setSearch(event.target.value);
            open({ cari: event.target.value });
          }}
          placeholder="Misalnya: makan, tidur, hujan"
          type="search"
          value={search}
        />
      </label>
      <Choices label="Kelompok doa" onChoose={(untuk) => open({ untuk })} options={filterOptions} value={audience} />

      {index.status === "loading" && <p role="status">Memuat daftar doa…</p>}
      {index.status === "error" && (
        <p className="companion-warning" role="alert">
          Daftar doa belum bisa dimuat. Periksa koneksi internet.{" "}
          <button className="plain-button" onClick={index.retry} type="button">Coba lagi</button>
        </p>
      )}
      {index.status === "ready" && (
        <section aria-labelledby="catalogue-count" className="companion-section">
          <div role="status">
            <h2 id="catalogue-count">{found.length > 0 ? `${found.length} doa` : "Tidak ada doa yang cocok"}</h2>
          </div>
          {found.length === 0 && <p>Coba kata yang lebih pendek, atau pilih kelompok “Semua”.</p>}
          <ul className="companion-dua-list">
            {paginateDua(found, page - 1).map((dua) => {
              const lamp = child ? lampFor(child, dua.id) : 0;
              return (
                <li key={dua.id}>
                  <Link className="companion-dua-row" state={{ list: params.toString() }} to={readerPath(dua.id)}>
                    <span className="companion-dua-name">
                      <strong>{dua.title}</strong>
                      <small>{about(dua)}</small>
                    </span>
                    {lamp > 0 && (
                      <>
                        <LampIcon level={lamp} />
                        <span className="visually-hidden">{lampWords[lamp]}</span>
                      </>
                    )}
                    <LearningIcon name="arrowRight" />
                  </Link>
                </li>
              );
            })}
          </ul>
          {pages > 1 && (
            <nav aria-label="Halaman daftar doa" className="companion-pages">
              <button className="plain-button" disabled={page === 1} onClick={() => turn(page - 1)} type="button">Sebelumnya</button>
              <p>{page} dari {pages}</p>
              <button className="plain-button" disabled={page === pages} onClick={() => turn(page + 1)} type="button">Berikutnya</button>
            </nav>
          )}
        </section>
      )}
    </article>
  );
}
