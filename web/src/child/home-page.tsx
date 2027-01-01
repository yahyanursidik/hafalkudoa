import { ViewTransition } from "react";
import { Link } from "react-router";

import { lessonPath, otherRoom, roomPath } from "../app/routes.js";
import { ChildBar } from "../components/child-bar.js";
import { ChildIcon, LampIcon } from "../components/child-icon.js";
import { HoldLock } from "../components/hold-lock.js";
import { useProgress } from "../components/progress-provider.js";
import { usePage } from "../components/use-page.js";
import { lessonsIn, placeIds, placeNames, type Lesson, type PlaceId } from "../content/lessons.js";
import { copyForPlan } from "../content/today.js";
import { Roof, Sky, skyAt, Yard } from "../illustrations/house-frame.js";
import { Picture } from "../illustrations/picture.js";
import { useChild } from "./child-gate.js";
import { ChildSwitcher } from "./child-switcher.js";
import { lampOfRoom, type HouseDua } from "./house.js";
import { duaScene, roomScene } from "./scenes.js";
import { useHouse, type HouseState } from "./use-house.js";

function roomLabel(place: PlaceId, items: readonly HouseDua[], isSuggested: boolean): string {
  const lit = items.filter((item) => item.lamp > 0).length;
  const count = items.length > 0 ? `. ${items.length} doa, ${lit} sudah dilatih` : "";
  return `${placeNames[place]}${count}${isSuggested ? ". Ayo ke sini hari ini" : ""}`;
}

function Room({
  place,
  lessons,
  items,
  hasName,
  suggestedId,
}: {
  readonly place: PlaceId;
  /** What lives here, known at once. */
  readonly lessons: readonly Lesson[];
  /** The same with its lamps, once the doa have loaded. */
  readonly items: readonly HouseDua[];
  readonly hasName: boolean;
  readonly suggestedId: string | undefined;
}) {
  const suggested = items.find((item) => item.dua.id === suggestedId);
  const onlyLesson = lessons.length === 1 ? lessons[0] : undefined;
  const only = onlyLesson && items[0];

  return (
    <ViewTransition
      default="none"
      name={onlyLesson ? duaScene(onlyLesson.externalId) : roomScene(place)}
      share="enter-room"
    >
      <Link
        aria-label={roomLabel(place, items, suggested !== undefined)}
        className={`room wakes${suggested ? " is-suggested" : ""}`}
        data-place={place}
        to={only ? lessonPath(only.dua.id) : roomPath(place)}
      >
        <Picture
          id={suggested?.picture ?? lessons[0]?.picture ?? "buku"}
          isMoving={suggested !== undefined}
          lamp={lampOfRoom(items)}
        />
        <span className="room-lamps">
          {items.map((item) => <LampIcon key={item.dua.id} level={item.lamp} />)}
        </span>
        {hasName && <span className="room-name">{placeNames[place]}</span>}
      </Link>
    </ViewTransition>
  );
}

function GroundNote({ state }: { readonly state: HouseState }) {
  if (state.status === "loading") {
    return <p className="ground-note" role="status">Membuka pintu rumah…</p>;
  }
  if (state.status === "error") {
    return (
      <p className="ground-note" role="alert">
        Doa belum bisa dimuat. Periksa koneksi internet.{" "}
        <button className="ground-retry" onClick={state.retry} type="button">Coba lagi</button>
      </p>
    );
  }
  const { house, plan, suggestedId } = state;
  const outside = house.others.find((item) => item.dua.id === suggestedId);
  const label = outside?.label ?? house.rooms.flatMap((room) => room.items).find((item) => item.dua.id === suggestedId)?.label ?? "";
  return <p className="ground-note">{copyForPlan(plan, label, outside === undefined)}</p>;
}

export function HomePage() {
  const child = useChild();
  const { state } = useProgress();
  const house = useHouse(child);
  const heading = usePage("Rumah");
  const isReady = house.status === "ready";
  const suggestedId = isReady ? house.suggestedId : undefined;
  const others = isReady ? house.house.others : [];
  const isComplete = isReady && house.house.rooms.every((room) => lampOfRoom(room.items) === 2);
  const sky = skyAt(house.now);

  return (
    // The house stays in sight behind the room that comes closer.
    <ViewTransition default="none" exit="stay-behind">
      <main className="home" data-mode={child.mode} data-sky={sky}>
        <Sky time={sky} />
        <ChildBar
          end={<HoldLock />}
          start={
            <div className="home-title">
              <h1 ref={heading} tabIndex={-1}>{child.name ? `Rumah ${child.name}` : "Rumah Doa"}</h1>
              {state.children.length > 1 && <ChildSwitcher />}
            </div>
          }
        />
        <div className="house">
          <Roof isBright={isComplete} />
          <ul className="house-rooms">
            {placeIds.map((place) => (
              <li key={place}>
                <Room
                  hasName={child.mode === "sd"}
                  items={isReady ? (house.house.rooms.find((room) => room.place === place)?.items ?? []) : []}
                  lessons={lessonsIn(child.mode, place)}
                  place={place}
                  suggestedId={suggestedId}
                />
              </li>
            ))}
          </ul>
        </div>
        <div className="ground">
          <Yard />
          <GroundNote state={house} />
          {others.length > 0 && (
            <Link
              className={`ground-shelf${others.some((item) => item.dua.id === suggestedId) ? " is-suggested" : ""}`}
              to={roomPath(otherRoom)}
            >
              <ChildIcon name="rak" />
              <span>Doa lain</span>
            </Link>
          )}
        </div>
      </main>
    </ViewTransition>
  );
}
