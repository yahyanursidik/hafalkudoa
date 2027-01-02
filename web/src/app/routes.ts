import type { PlaceId } from "../content/lessons.js";

/** Every page's address, in one place so links and routes cannot drift apart. */
export const routes = {
  home: "/",
  start: "/mulai",
  room: "/ruang/:place",
  lesson: "/hafalan/:id",
  companion: "/pendamping",
  voices: "/pendamping/suara",
  voice: "/pendamping/suara/:id",
  children: "/pendamping/anak",
  settings: "/pendamping/pengaturan",
  catalogue: "/doa",
  reader: "/doa/:id",
} as const;

/** Doa a child started outside the six rooms. */
export const otherRoom = "lain";

export function roomPath(place: PlaceId | typeof otherRoom): string {
  return routes.room.replace(":place", place);
}

export function lessonPath(duaId: string): string {
  return routes.lesson.replace(":id", encodeURIComponent(duaId));
}

export function voicePath(duaId: string): string {
  return routes.voice.replace(":id", encodeURIComponent(duaId));
}

export function readerPath(duaId: string): string {
  return routes.reader.replace(":id", encodeURIComponent(duaId));
}

/** Addresses from before the house. Saved links keep working. */
export const movedRoutes: Readonly<Record<string, string>> = {
  "/hafalan": routes.home,
  "/murajaah": routes.companion,
  "/saya": routes.companion,
};
