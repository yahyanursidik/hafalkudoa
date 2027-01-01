import { ViewTransition } from "react";
import { Link, Navigate, useParams } from "react-router";

import { lessonPath, otherRoom, routes } from "../app/routes.js";
import { ChildBar, HomeLink } from "../components/child-bar.js";
import { LampIcon } from "../components/child-icon.js";
import { usePage } from "../components/use-page.js";
import { isPlaceId, placeNames } from "../content/lessons.js";
import { Picture } from "../illustrations/picture.js";
import { useChild } from "./child-gate.js";
import type { HouseDua } from "./house.js";
import { duaScene, lampWords, roomScene } from "./scenes.js";
import { useHouse } from "./use-house.js";

function Frame({ item, isSuggested }: { readonly item: HouseDua; readonly isSuggested: boolean }) {
  return (
    <Link
      aria-label={`${item.label}, ${lampWords[item.lamp]}${isSuggested ? ". Ayo belajar ini hari ini" : ""}`}
      className={`frame wakes${isSuggested ? " is-suggested" : ""}`}
      to={lessonPath(item.dua.id)}
    >
      <ViewTransition default="none" name={duaScene(item.dua.externalId)} share="enter-room">
        <span className="frame-picture">
          <Picture id={item.picture} isMoving={isSuggested} lamp={item.lamp} />
        </span>
      </ViewTransition>
      <span className="room-lamps"><LampIcon level={item.lamp} /></span>
      <span className="frame-plate">{item.label}</span>
    </Link>
  );
}

/** Inside one room: each doa hangs on the wall as a framed picture. */
export function RoomPage() {
  const { place } = useParams();
  const child = useChild();
  const house = useHouse(child);
  const isOther = place === otherRoom;
  const name = isOther ? "Doa lain" : isPlaceId(place) ? placeNames[place] : "";
  const heading = usePage(name);

  if (!isOther && !isPlaceId(place)) {
    return <Navigate replace to={routes.home} />;
  }

  const items =
    house.status !== "ready"
      ? []
      : isOther
        ? house.house.others
        : (house.house.rooms.find((room) => room.place === place)?.items ?? []);
  const suggestedId = house.status === "ready" ? house.suggestedId : undefined;

  return (
    <ViewTransition default="none" name={roomScene(place)} share="enter-room">
      <main className="room-page" data-place={place}>
        <ChildBar end={<span className="round-space" />} start={<HomeLink />}>
          <h1 ref={heading} tabIndex={-1}>{name}</h1>
        </ChildBar>
        {house.status === "loading" && <p className="room-status" role="status">Membuka ruangan…</p>}
        {house.status === "error" && (
          <div className="room-status" role="alert">
            <p>Doa belum bisa dimuat. Periksa koneksi internet.</p>
            <button className="main-button" onClick={house.retry} type="button">Coba lagi</button>
          </div>
        )}
        {house.status === "ready" && items.length === 0 && (
          <p className="room-status">Belum ada doa di sini. Pendamping bisa memilihnya dari daftar semua doa.</p>
        )}
        <ul className="frames" data-count={Math.min(items.length, 5)}>
          {items.map((item) => (
            <li key={item.dua.id}>
              <Frame isSuggested={item.dua.id === suggestedId} item={item} />
            </li>
          ))}
        </ul>
      </main>
    </ViewTransition>
  );
}
