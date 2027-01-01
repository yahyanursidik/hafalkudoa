import type { DuaAudience, PublicDuaDetail } from "./dua-api.js";

/** How the grown-up narrows 225 doa down to the one they are looking for. */
export const audienceFilters = ["KIDS", "FAMILY", "ALL"] as const;
export type AudienceFilter = (typeof audienceFilters)[number];

export const audienceNames: Readonly<Record<AudienceFilter, string>> = {
  KIDS: "Untuk anak",
  FAMILY: "Bersama orang tua",
  ALL: "Semua",
};

export function isAudienceFilter(value: string | null): value is AudienceFilter {
  return audienceFilters.some((filter) => filter === value);
}

const plain = (text: string): string => text.toLocaleLowerCase("id");

/** Matches the title, the group it belongs to, and its tags. */
export function findDua(
  items: readonly PublicDuaDetail[],
  search: string,
  audience: DuaAudience | "ALL" = "ALL",
): readonly PublicDuaDetail[] {
  const query = plain(search.trim());
  return items.filter(
    (dua) =>
      (audience === "ALL" || dua.curation?.audience === audience) &&
      (!query || [dua.title, dua.group, dua.curation?.chapter, ...dua.tags].some((text) => text && plain(text).includes(query))),
  );
}
