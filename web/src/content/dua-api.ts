import * as z from "zod/mini";

const nonBlankText = z.string().check(z.refine((value) => value.trim().length > 0, "must not be blank"));
const count = z.int().check(z.nonnegative());

export const duaAudienceSchema = z.enum(["KIDS", "FAMILY", "ADULT"]);
export type DuaAudience = z.infer<typeof duaAudienceSchema>;

export const duaCurationSchema = z.object({
  audience: duaAudienceSchema,
  chapter: nonBlankText,
  difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]),
});

export const duaChunkSchema = z.object({
  sequence: count,
  arabicStart: count,
  arabicEnd: z.int().check(z.positive()),
  latinSegment: z.string(),
  visualGroup: z.int().check(z.minimum(1), z.maximum(5)),
});

export const duaChapterSchema = z.object({
  chapter: nonBlankText,
  total: count,
  kids: count,
});

export const publicDuaListItemSchema = z.object({
  id: nonBlankText,
  externalId: nonBlankText,
  title: nonBlankText,
  group: z.nullable(z.string()),
  tags: z.array(nonBlankText),
  curation: z._default(z.nullable(duaCurationSchema), null),
});

export const publicDuaDetailSchema = z.extend(publicDuaListItemSchema, {
  arabic: nonBlankText,
  latin: nonBlankText,
  translation: nonBlankText,
  source: nonBlankText,
  chunks: z._default(z.array(duaChunkSchema), []),
});

export const duaBundleSchema = z.object({
  generatedAt: z.string(),
  chapters: z.array(duaChapterSchema),
  items: z.array(publicDuaDetailSchema),
});

export type PublicDuaListItem = z.infer<typeof publicDuaListItemSchema>;
export type PublicDuaDetail = z.infer<typeof publicDuaDetailSchema>;
export type DuaBundle = z.infer<typeof duaBundleSchema>;

export const duaPageSize = 12;

export function paginateDua<Item>(items: readonly Item[], page: number): readonly Item[] {
  return items.slice(page * duaPageSize, (page + 1) * duaPageSize);
}

export function duaPageCount(itemCount: number): number {
  return Math.max(1, Math.ceil(itemCount / duaPageSize));
}

/**
 * The catalogue ships with the app as a static file. Reading it needs no
 * database and no upstream API, so the doa still open when either is down.
 */
export const duaBundleUrl = "/content/dua.json";

let bundleRequest: Promise<DuaBundle> | undefined;
let loadedBundle: DuaBundle | undefined;

export function resetDuaBundleCache(): void {
  bundleRequest = undefined;
  loadedBundle = undefined;
}

/** The catalogue when it is already here, so a next page opens without a pause. */
export function peekDuaBundle(): DuaBundle | undefined {
  return loadedBundle;
}

export async function loadDuaBundle(fetcher: typeof fetch = fetch): Promise<DuaBundle> {
  bundleRequest ??= (async () => {
    const response = await fetcher(duaBundleUrl);
    if (!response.ok) {
      throw new Error("Daftar doa belum dapat dimuat.");
    }
    loadedBundle = duaBundleSchema.parse(await response.json());
    return loadedBundle;
  })().catch((error: unknown) => {
    bundleRequest = undefined;
    throw error;
  });

  return bundleRequest;
}
