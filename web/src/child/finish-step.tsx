import type { RefObject } from "react";
import { Link } from "react-router";

import { routes } from "../app/routes.js";
import { ChildIcon, LampIcon } from "../components/child-icon.js";
import { dayKey, describeDay, masteryThreshold, type DuaProgress } from "../content/progress.js";
import { LessonFoot } from "./lesson-parts.js";

/** The cord that turns on the room's lamp. A tap is enough; a pull works too. */
export function LampCord({ isPulled, onPull }: { readonly isPulled: boolean; readonly onPull: () => void }) {
  return (
    <button
      aria-label="Tarik tali lampu"
      className={`lamp-cord${isPulled ? " is-pulled" : ""}`}
      disabled={isPulled}
      onClick={onPull}
      onPointerDown={(event) => event.currentTarget.releasePointerCapture?.(event.pointerId)}
      onPointerLeave={(event) => {
        // Dragged down and away is a pull as well.
        if (event.buttons === 1 && event.clientY > event.currentTarget.getBoundingClientRect().bottom) {
          onPull();
        }
      }}
      type="button"
    >
      <svg aria-hidden="true" focusable="false" viewBox="0 0 60 150">
        <path d="M30 0v100" />
        <circle cx="30" cy="116" r="17" />
      </svg>
    </button>
  );
}

function nextMeeting(item: DuaProgress | undefined): string {
  if (!item) {
    return "";
  }
  const day = describeDay(item.dueOn, dayKey(new Date()));
  const when = /^\p{Lu}\p{Ll}+$/u.test(day) ? day.toLocaleLowerCase("id") : day;
  if (item.status === "hafal") {
    return `Kita ulangi ${when}, supaya tetap terang.`;
  }
  const left = masteryThreshold - item.streakOfRecalls;
  return left < masteryThreshold
    ? `Kita ulangi ${when}. Kalau lancar di ${left} hari lain, lampunya jadi terang.`
    : `Kita ulangi ${when}.`;
}

/** The reward is the room itself lighting up, and a reason to use the doa. */
export function FinishStep({
  heading,
  isLit,
  item,
  onLight,
  practice,
}: {
  readonly heading: RefObject<HTMLHeadingElement | null>;
  readonly isLit: boolean;
  readonly item: DuaProgress | undefined;
  readonly onLight: () => void;
  readonly practice: string;
}) {
  const isBright = item?.status === "hafal";

  if (!isLit) {
    return (
      <>
        <div className="lesson-text">
          <h1 ref={heading} tabIndex={-1}>Nyalakan lampunya!</h1>
          <p>Kamu sudah berlatih. Tarik talinya.</p>
        </div>
        <button className="big-button is-main is-wide" onClick={onLight} type="button">
          <LampIcon level={1} />
          <span>Nyalakan</span>
        </button>
      </>
    );
  }

  return (
    <>
      <div className="lesson-text finish">
        <h1 ref={heading} tabIndex={-1}>{isBright ? "Lampunya terang! Doa ini sudah hafal." : "Lampunya menyala!"}</h1>
        <p className="finish-practice">{practice}</p>
        <p className="finish-next">{nextMeeting(item)}</p>
      </div>
      <LessonFoot>
        <Link className="main-button" to={routes.home}>
          <ChildIcon name="rumah" />
          <span>Kembali ke rumah</span>
        </Link>
      </LessonFoot>
    </>
  );
}
