import { startTransition, useMemo, useState, ViewTransition, type ReactNode } from "react";
import { Link, useParams } from "react-router";

import { routes } from "../app/routes.js";
import { ChildBar, HomeLink } from "../components/child-bar.js";
import { DuaSheetButton } from "../components/dua-sheet.js";
import { useProgress } from "../components/progress-provider.js";
import { useDuaIndex, type DuaIndex } from "../components/use-dua-index.js";
import { usePage, useScreen } from "../components/use-page.js";
import type { PublicDuaDetail } from "../content/dua-api.js";
import { findFamiliar } from "../content/familiar.js";
import { firstHelpFor, footingFor, listensFor, paudSteps, sdSteps, type PaudStep, type SdStep } from "../content/lesson-flow.js";
import { lessonFor, sameOpeningIds, type Lesson } from "../content/lessons.js";
import { partsOf } from "../content/parts.js";
import { lampFor, startedDuaIds, type ChildRecord, type RecallOutcome } from "../content/progress.js";
import { Picture } from "../illustrations/picture.js";
import { useVoice } from "../voice/use-voice.js";
import { useChild } from "./child-gate.js";
import { FinishStep, LampCord } from "./finish-step.js";
import { ListenStep, MeaningStep, SameStep, TryStep, WhenStep, type SameOpening } from "./paud-steps.js";
import { duaScene, roomScene } from "./scenes.js";
import { AssessStep, BeginStep, FadeStep, MatchStep, PartsStep } from "./sd-steps.js";

type Step = PaudStep | SdStep;

/** Steps that look at the picture. The others need the room for reading. */
const stepsWithScene: ReadonlySet<Step> = new Set<Step>(["dengar", "arti", "bisa", "mulai", "nilai", "selesai"]);

function stepsFor(child: ChildRecord, dua: PublicDuaDetail, lesson: Lesson | undefined): readonly Step[] {
  const footing = footingFor(child.items[dua.id]);
  if (child.mode === "paud") {
    return paudSteps(footing, {
      hasMoment: lesson !== undefined,
      sharesOpening: sameOpeningIds.some((externalId) => externalId === dua.externalId),
    });
  }
  return sdSteps(footing, { hasMeanings: lesson?.mode === "sd" && lesson.meanings.length > 1 });
}

function practiceFor(lesson: Lesson | undefined): string {
  if (!lesson) {
    return "Ulangi doa ini bersama pendamping.";
  }
  return lesson.mode === "paud" ? `Ajak anak mengucapkannya ${lesson.practice}.` : lesson.practice;
}

function sameOpenings(child: ChildRecord, index: DuaIndex): readonly SameOpening[] {
  return sameOpeningIds.flatMap((externalId) => {
    const dua = index.byExternalId.get(externalId);
    const lesson = lessonFor("paud", externalId);
    return dua && lesson
      ? [{ duaId: dua.id, arabic: dua.arabic, label: lesson.label, picture: lesson.picture, isKnown: lampFor(child, dua.id) > 0 }]
      : [];
  });
}

function StepDots({ count, place }: { readonly count: number; readonly place: number }) {
  return (
    <span aria-label={`Langkah ${place + 1} dari ${count}`} className="step-dots" role="img">
      {Array.from({ length: count }, (_, index) => (
        <i className={index < place ? "is-done" : index === place ? "is-now" : ""} key={index} />
      ))}
    </span>
  );
}

function LessonRun({ child, dua, index }: { readonly child: ChildRecord; readonly dua: PublicDuaDetail; readonly index: DuaIndex }) {
  const { review, settings } = useProgress();
  const lesson = lessonFor(child.mode, dua.externalId);
  const parts = useMemo(() => partsOf(dua, lesson?.mode === "sd" ? lesson.meanings : []), [dua, lesson]);

  // A lesson keeps the shape it opened with, even after its review is written down.
  const [opening] = useState(() => ({
    footing: footingFor(child.items[dua.id]),
    steps: stepsFor(child, dua, lesson),
    lamp: lampFor(child, dua.id),
    places: sameOpenings(child, index),
    familiar: findFamiliar(dua, startedDuaIds(child).flatMap((duaId) => index.byId.get(duaId) ?? [])),
  }));
  const [place, setPlace] = useState(0);
  const [heard, setHeard] = useState(0);
  const [isLit, setLit] = useState(false);
  const voice = useVoice(dua.id, parts, () => setHeard((count) => count + 1));

  const step = opening.steps[place] ?? "selesai";
  const label = lesson?.label ?? dua.title;
  const heading = usePage(label);
  useScreen(heading, isLit ? "menyala" : step);
  const hasScene = stepsWithScene.has(step);

  const goOn = (): void => {
    voice.stop();
    startTransition(() => setPlace(place + 1));
  };
  const assess = (outcome: RecallOutcome): void => {
    review(dua.id, outcome);
    goOn();
  };
  const common = { dua, parts, voice, heading, onNext: goOn };

  const panel = (): ReactNode => {
    switch (step) {
      case "dengar":
        return <ListenStep {...common} heard={heard} label={label} wanted={listensFor(opening.footing)} />;
      case "kapan":
        return lesson?.mode === "paud" && <WhenStep {...common} lesson={lesson} />;
      case "sama":
        return <SameStep {...common} places={opening.places} />;
      case "arti":
        return <MeaningStep {...common} />;
      case "bisa":
        return <TryStep {...common} onAssess={assess} />;
      case "mulai":
        return <BeginStep {...common} familiar={opening.familiar} intro={lesson?.mode === "sd" ? lesson.intro : ""} label={label} />;
      case "potong":
        return <PartsStep {...common} />;
      case "pasang":
        return <MatchStep {...common} />;
      case "pudar":
        return <FadeStep {...common} firstHelp={firstHelpFor(opening.footing)} />;
      case "nilai":
        return <AssessStep heading={heading} onAssess={assess} />;
      case "selesai":
        return (
          <FinishStep
            heading={heading}
            isLit={isLit}
            item={child.items[dua.id]}
            onLight={() => setLit(true)}
            practice={practiceFor(lesson)}
          />
        );
    }
  };

  const lamp = step !== "selesai" ? opening.lamp : isLit ? lampFor(child, dua.id) : 0;
  const room = lesson?.place ?? "keluarga";

  return (
    <ViewTransition default="none" name={roomScene(room)} share="enter-room">
      <main
        className={`lesson${hasScene ? " has-scene" : ""}`}
        data-arabic-size={settings.arabicSize}
        data-mode={child.mode}
        data-place={room}
        data-step={step}
      >
        <ChildBar end={<DuaSheetButton dua={dua} />} start={<HomeLink />}>
          <StepDots count={opening.steps.length} place={place} />
        </ChildBar>
        {hasScene && (
          <ViewTransition default="none" exit="stay-behind" name={duaScene(dua.externalId)} share="enter-room" update="enter-room">
            <div className="lesson-scene">
              <Picture id={lesson?.picture ?? "buku"} isMoving lamp={lamp} />
              {step === "selesai" && <LampCord isPulled={isLit} onPull={() => setLit(true)} />}
            </div>
          </ViewTransition>
        )}
        {/* The same name as in lesson.css, so the paper slides to its new height between two steps. */}
        <ViewTransition default="none" name="lesson-panel" update="paper-slide">
          <section aria-label="Latihan" className="lesson-panel">
            <div className="lesson-step" key={step}>{panel()}</div>
          </section>
        </ViewTransition>
      </main>
    </ViewTransition>
  );
}

export function LessonPage() {
  const { id } = useParams();
  const child = useChild();
  const index = useDuaIndex();
  const dua = index.status === "ready" ? index.byId.get(id ?? "") : undefined;

  if (index.status === "ready" && dua) {
    return <LessonRun child={child} dua={dua} index={index} key={`${child.id}-${dua.id}`} />;
  }
  return (
    <main className="lesson" data-place="keluarga">
      <ChildBar end={<span className="round-space" />} start={<HomeLink />} />
      <section className="lesson-panel">
        {index.status === "loading" ? (
          <p className="room-status" role="status">Menyiapkan latihan…</p>
        ) : (
          <div className="room-status" role="alert">
            <h1>Doa belum bisa dibuka</h1>
            <p>{index.status === "error" ? "Periksa koneksi internet, lalu coba lagi." : "Doa ini tidak ada di daftar."}</p>
            {index.status === "error" ? (
              <button className="main-button" onClick={index.retry} type="button">Coba lagi</button>
            ) : (
              <Link className="main-button" to={routes.home}>Kembali ke rumah</Link>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
