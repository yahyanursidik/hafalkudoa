import { useEffect, useMemo } from "react";
import { Link, useLocation, useOutletContext, useParams } from "react-router";

import { lessonPath, routes, voicePath } from "../app/routes.js";
import { litWords } from "../child/lesson-parts.js";
import { ArabicText } from "../components/arabic-text.js";
import { LatinText } from "../components/latin-text.js";
import { LearningIcon } from "../components/learning-icon.js";
import { useProgress } from "../components/progress-provider.js";
import { useDuaIndex } from "../components/use-dua-index.js";
import { usePage } from "../components/use-page.js";
import type { PublicDuaDetail } from "../content/dua-api.js";
import { partsOf } from "../content/parts.js";
import type { AppSettings } from "../content/progress.js";
import { useVoice } from "../voice/use-voice.js";
import { arabicSizes, Choices, DuaNotFound, PageHeading, Toggle } from "./companion-parts.js";
import type { FocusMode } from "./companion-shell.js";
import { PartRows } from "./part-rows.js";

const latinHelp = [
  { value: "besar", label: "Besar" },
  { value: "kecil", label: "Kecil" },
  { value: "tanpa", label: "Tanpa" },
] as const;
type LatinHelp = (typeof latinHelp)[number]["value"];

const settingsFor: Readonly<Record<LatinHelp, Partial<AppSettings>>> = {
  besar: { latinVisible: true, latinLarge: true },
  kecil: { latinVisible: true, latinLarge: false },
  tanpa: { latinVisible: false },
};

function BackToList() {
  const location = useLocation();
  const list: unknown = (location.state as { readonly list?: unknown } | null)?.list;
  return (
    <Link className="back-link" to={{ pathname: routes.catalogue, search: typeof list === "string" ? list : "" }}>
      <LearningIcon name="arrowLeft" />
      <span>Semua doa</span>
    </Link>
  );
}

function Reader({ dua }: { readonly dua: PublicDuaDetail }) {
  const { changeSettings, settings } = useProgress();
  const { isFocusMode, setFocusMode } = useOutletContext<FocusMode>();
  const parts = useMemo(() => partsOf(dua), [dua]);
  const voice = useVoice(dua.id, parts);
  const heading = usePage(dua.title);
  const help: LatinHelp = !settings.latinVisible ? "tanpa" : settings.latinLarge ? "besar" : "kecil";
  const latin = settings.latinVisible && <p className="reader-latin"><LatinText text={dua.latin} /></p>;

  useEffect(() => () => setFocusMode(false), [setFocusMode]);

  return (
    <>
      {!isFocusMode && <BackToList />}
      <PageHeading heading={heading} title={dua.title}>
        {!isFocusMode && (
          <p className="companion-small">{[dua.curation?.chapter ?? dua.group, ...dua.tags].filter(Boolean).join(" · ")}</p>
        )}
      </PageHeading>

      <section aria-label="Bacaan" className="reader-stage" data-arabic-size={settings.arabicSize} data-latin={help}>
        {settings.colorGuidance ? (
          <PartRows hasLatin={settings.latinVisible} isLatinFirst={settings.latinFirst} parts={parts} voice={voice} />
        ) : (
          <>
            {settings.latinFirst && latin}
            <ArabicText litWords={litWords(voice, parts)} text={dua.arabic} />
            {!settings.latinFirst && latin}
          </>
        )}
        <button
          aria-expanded={settings.translationVisible}
          className="plain-button"
          onClick={() => changeSettings({ translationVisible: !settings.translationVisible })}
          type="button"
        >
          {settings.translationVisible ? "Sembunyikan arti" : "Tampilkan arti"}
        </button>
        {settings.translationVisible && <p className="reader-meaning">{dua.translation}</p>}
      </section>

      <div className="companion-actions">
        <button className="plain-button" onClick={() => (voice.isPlaying ? voice.stop() : voice.play())} type="button">
          {voice.isPlaying ? "Berhenti" : voice.hasVoice ? "Putar rekaman" : "Tuntun kata demi kata"}
        </button>
        {isFocusMode ? (
          <button className="plain-button" onClick={() => setFocusMode(false)} type="button">Keluar dari mode fokus</button>
        ) : (
          <>
            <Link className="plain-button" to={voicePath(dua.id)}>{voice.hasVoice ? "Atur rekaman" : "Rekam suara"}</Link>
            <Link className="plain-button is-main" to={lessonPath(dua.id)}>Latih doa ini</Link>
          </>
        )}
      </div>

      <section aria-labelledby="reader-source" className="companion-section">
        <h2 id="reader-source">Sumber</h2>
        <p className="reader-source">{dua.source}</p>
      </section>

      {!isFocusMode && (
        <section aria-labelledby="reader-view" className="companion-section">
          <h2 id="reader-view">Tampilan bacaan</h2>
          <h3>Bantuan Latin</h3>
          <Choices label="Bantuan Latin" onChoose={(value) => changeSettings(settingsFor[value])} options={latinHelp} value={help} />
          <h3>Ukuran huruf Arab</h3>
          <Choices label="Ukuran huruf Arab" onChoose={(arabicSize) => changeSettings({ arabicSize })} options={arabicSizes} value={settings.arabicSize} />
          <div className="companion-toggles">
            {settings.latinVisible && (
              <Toggle
                detail="Untuk yang belum lancar membaca Arab."
                isOn={settings.latinFirst}
                label="Latin di atas Arab"
                onToggle={() => changeSettings({ latinFirst: !settings.latinFirst })}
              />
            )}
            <Toggle
              detail="Tiap bagian diberi warna dan bentuk, sama seperti di latihan."
              isOn={settings.colorGuidance}
              label="Petunjuk warna"
              onToggle={() => changeSettings({ colorGuidance: !settings.colorGuidance })}
            />
            <Toggle
              detail="Hanya doa dan sumbernya yang terlihat."
              isOn={isFocusMode}
              label="Mode fokus"
              onToggle={() => {
                setFocusMode(true);
                window.scrollTo(0, 0);
              }}
            />
          </div>
        </section>
      )}
    </>
  );
}

export function ReaderPage() {
  const { id } = useParams();
  const index = useDuaIndex();
  const dua = index.status === "ready" ? index.byId.get(id ?? "") : undefined;

  return (
    <article className="companion">
      {dua ? (
        <Reader dua={dua} key={dua.id} />
      ) : (
        <>
          <BackToList />
          {index.status === "loading" && <p role="status">Membuka doa…</p>}
          {index.status === "error" && (
            <p className="companion-warning" role="alert">
              Doa belum bisa dimuat. Periksa koneksi internet.{" "}
              <button className="plain-button" onClick={index.retry} type="button">Coba lagi</button>
            </p>
          )}
          {index.status === "ready" && <DuaNotFound />}
        </>
      )}
    </article>
  );
}
