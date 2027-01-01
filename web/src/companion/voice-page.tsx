import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";

import { routes, voicePath } from "../app/routes.js";
import { ChildIcon } from "../components/child-icon.js";
import { LearningIcon } from "../components/learning-icon.js";
import { useProgress } from "../components/progress-provider.js";
import { useDuaIndex } from "../components/use-dua-index.js";
import { usePage } from "../components/use-page.js";
import type { PublicDuaDetail } from "../content/dua-api.js";
import { pathFor } from "../content/lessons.js";
import { partsOf } from "../content/parts.js";
import { dayKey, describeDay } from "../content/progress.js";
import { useRecordedDua } from "../voice/use-recorded-dua.js";
import { useRecorder } from "../voice/use-recorder.js";
import { useVoice } from "../voice/use-voice.js";
import { deleteRecording, loadRecording, onRecordingsChange } from "../voice/voice-store.js";
import { ConfirmButton, DuaNotFound, PageHeading } from "./companion-parts.js";
import { PartRows } from "./part-rows.js";

const clock = (seconds: number): string => `${Math.floor(seconds / 60)}:${`${seconds % 60}`.padStart(2, "0")}`;

/** The next doa on the path that has no voice yet, to record a few in a row. */
function useNextWithoutVoice(duaId: string): PublicDuaDetail | undefined {
  const { child } = useProgress();
  const index = useDuaIndex();
  const recorded = useRecordedDua();
  if (!child || index.status !== "ready" || !recorded) {
    return undefined;
  }
  const path = pathFor(child.mode).flatMap((lesson) => index.byExternalId.get(lesson.externalId) ?? []);
  const place = path.findIndex((dua) => dua.id === duaId);
  return [...path.slice(place + 1), ...path.slice(0, Math.max(place, 0))].find((dua) => !recorded.has(dua.id));
}

/** When this doa was recorded, or null when it was not. */
function useRecordedOn(duaId: string): string | null {
  const [day, setDay] = useState<string | null>(null);
  useEffect(() => {
    let current = true;
    const load = (): void =>
      void loadRecording(duaId)
        .catch(() => undefined)
        .then((recording) => {
          if (current) {
            setDay(recording?.recordedOn ?? null);
          }
        });
    load();
    const unsubscribe = onRecordingsChange(load);
    return () => {
      current = false;
      unsubscribe();
    };
  }, [duaId]);
  return day;
}

function Studio({ dua }: { readonly dua: PublicDuaDetail }) {
  const parts = useMemo(() => partsOf(dua), [dua]);
  const { cancel, finish, nextPart, start, state } = useRecorder(dua.id);
  const voice = useVoice(dua.id, parts);
  const recordedOn = useRecordedOn(dua.id);
  const next = useNextWithoutVoice(dua.id);
  const heading = usePage(`Rekam ${dua.title}`);
  const isLast = state.status === "merekam" && state.part >= parts.length - 1;
  const isBusy = state.status === "meminta" || state.status === "menyimpan";

  return (
    <>
      <PageHeading heading={heading} title={dua.title}>
        <p>
          {parts.length > 1
            ? "Baca tanpa putus dari awal sampai akhir. Ketuk tombol di bawah setiap kali pindah bagian, supaya anak bisa mengulang satu bagian saja."
            : "Baca pelan dan jelas, sekali saja. Kalau kurang pas, rekam ulang."}
        </p>
        {recordedOn && state.status !== "merekam" && (
          <ConfirmButton
            confirmLabel="Hapus rekaman"
            onConfirm={() => void deleteRecording(dua.id).catch(() => undefined)}
            question="Setelah dihapus, tombol Dengar kembali menuntun pendamping membaca. Ini tidak bisa dibatalkan."
            title="Hapus rekaman ini?"
          >
            Hapus rekaman
          </ConfirmButton>
        )}
      </PageHeading>

      <PartRows activePart={state.status === "merekam" ? state.part : null} parts={parts} voice={voice} />

      <div className="voice-controls">
        <p className="voice-state" role="status">
          {state.status === "siap" && (recordedOn ? `Direkam ${describeDay(recordedOn, dayKey(new Date())).toLocaleLowerCase("id")}.` : "Belum ada rekaman.")}
          {state.status === "meminta" && "Izinkan mikrofon kalau diminta."}
          {state.status === "merekam" && (parts.length > 1 ? `Merekam bagian ${state.part + 1} dari ${parts.length}` : "Merekam")}
          {state.status === "menyimpan" && "Menyimpan rekaman…"}
          {state.status === "tersimpan" && "Rekaman tersimpan di perangkat ini."}
          {state.status === "gagal" && state.message}
        </p>

        {state.status === "merekam" ? (
          <>
            <p aria-hidden="true" className="voice-clock"><i />{clock(state.seconds)}</p>
            <div className="voice-actions">
              <button className="plain-button" onClick={cancel} type="button">Batal</button>
              <button className="primary-action" onClick={isLast ? finish : nextPart} type="button">
                <ChildIcon name={isLast ? "berhenti" : "lanjut"} />
                <span>{isLast ? "Selesai" : "Bagian berikutnya"}</span>
              </button>
            </div>
          </>
        ) : (
          <div className="voice-actions">
            {recordedOn && (
              <button className="plain-button is-main" disabled={isBusy} onClick={() => (voice.isPlaying ? voice.stop() : voice.play())} type="button">
                {voice.isPlaying ? "Berhenti" : "Putar rekaman"}
              </button>
            )}
            <button
              className={recordedOn ? "plain-button" : "primary-action"}
              disabled={isBusy}
              onClick={() => {
                voice.stop();
                start();
              }}
              type="button"
            >
              {!recordedOn && <ChildIcon name="mikrofon" />}
              <span>{recordedOn ? "Rekam ulang" : "Mulai merekam"}</span>
            </button>
          </div>
        )}
        {recordedOn && state.status !== "merekam" && next && (
          <Link className="back-link voice-next" to={voicePath(next.id)}>
            <span>Rekam berikutnya: {next.title}</span>
            <LearningIcon name="arrowRight" />
          </Link>
        )}
      </div>
    </>
  );
}

export function VoicePage() {
  const { id } = useParams();
  const index = useDuaIndex();
  const dua = index.status === "ready" ? index.byId.get(id ?? "") : undefined;

  return (
    <article className="companion">
      <Link className="back-link" to={routes.voices}>
        <LearningIcon name="arrowLeft" />
        <span>Rekam suara</span>
      </Link>
      {index.status === "loading" && <p role="status">Membuka doa…</p>}
      {index.status === "error" && (
        <p className="companion-warning" role="alert">
          Doa belum bisa dimuat.{" "}
          <button className="plain-button" onClick={index.retry} type="button">Coba lagi</button>
        </p>
      )}
      {index.status === "ready" && !dua && <DuaNotFound />}
      {dua && <Studio dua={dua} key={dua.id} />}
    </article>
  );
}
