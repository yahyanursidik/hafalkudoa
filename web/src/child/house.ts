import type { DuaIndex } from "../components/use-dua-index.js";
import type { PublicDuaDetail } from "../content/dua-api.js";
import {
  lessonFor,
  lessonsIn,
  pathFor,
  placeIds,
  type LearningMode,
  type Lesson,
  type PictureId,
  type PlaceId,
} from "../content/lessons.js";
import { lampFor, startedDuaIds, type ChildRecord, type LampLevel } from "../content/progress.js";

/** One doa as it appears in the house: its picture, its name, its lamp. */
export type HouseDua = {
  readonly dua: PublicDuaDetail;
  readonly label: string;
  readonly picture: PictureId;
  readonly lamp: LampLevel;
};

function houseDua(child: ChildRecord, dua: PublicDuaDetail, lesson: Lesson | undefined): HouseDua {
  return {
    dua,
    label: lesson?.label ?? dua.title,
    picture: lesson?.picture ?? "buku",
    lamp: lampFor(child, dua.id),
  };
}

/** The doa that live in one room, in learning order. */
export function duaInRoom(child: ChildRecord, index: DuaIndex, place: PlaceId): readonly HouseDua[] {
  return lessonsIn(child.mode, place).flatMap((lesson) => {
    const dua = index.byExternalId.get(lesson.externalId);
    return dua ? [houseDua(child, dua, lesson)] : [];
  });
}

const otherModes: Readonly<Record<LearningMode, LearningMode>> = { paud: "sd", sd: "paud" };

/** Doa the child started that have no room at this level, newest first. */
export function duaOutsideRooms(child: ChildRecord, index: DuaIndex): readonly HouseDua[] {
  const inRooms = new Set(pathFor(child.mode).map((lesson) => lesson.externalId));
  return startedDuaIds(child).flatMap((duaId) => {
    const dua = index.byId.get(duaId);
    return dua && !inRooms.has(dua.externalId)
      ? [houseDua(child, dua, lessonFor(otherModes[child.mode], dua.externalId))]
      : [];
  });
}

/** A room glows with its first practised doa and shines once all are memorised. */
export function lampOfRoom(items: readonly HouseDua[]): LampLevel {
  if (items.length > 0 && items.every((item) => item.lamp === 2)) {
    return 2;
  }
  return items.some((item) => item.lamp > 0) ? 1 : 0;
}

export type House = {
  readonly rooms: readonly { readonly place: PlaceId; readonly items: readonly HouseDua[] }[];
  readonly others: readonly HouseDua[];
};

export function houseFor(child: ChildRecord, index: DuaIndex): House {
  return {
    rooms: placeIds.map((place) => ({ place, items: duaInRoom(child, index, place) })),
    others: duaOutsideRooms(child, index),
  };
}

/** Every doa this child may be invited to, in the order of the path. */
export function candidateIds(child: ChildRecord, index: DuaIndex, house: House): readonly string[] {
  const path = pathFor(child.mode).flatMap((lesson) => index.byExternalId.get(lesson.externalId)?.id ?? []);
  return [...path, ...house.others.map((item) => item.dua.id)];
}
