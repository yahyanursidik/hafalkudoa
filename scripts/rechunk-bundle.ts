/**
 * Rebuilds the memorisation chunks inside the shipped bundle, and nothing else.
 *
 * Chunks are derived from the Arabic and Latin the bundle already carries, so a
 * change to the chunking rules needs no database. Every other field is written
 * back as it was read. To publish a content change, use `doa:export` instead.
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { publicDuaDetailSchema } from "../src/api/dua.js";
import { buildChunks } from "../src/content/chunking.js";
import { logger } from "../src/lib/logger.js";

const bundlePath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../web/public/content/dua.json");

type Bundle = { generatedAt: string; chapters: unknown; items: unknown[] };

async function main(): Promise<void> {
  const bundle = JSON.parse(await readFile(bundlePath, "utf8")) as Bundle;
  let changed = 0;

  const items = bundle.items.map((entry) => {
    const item = publicDuaDetailSchema.parse(entry);
    const chunks = buildChunks(item.arabic, item.latin);
    if (JSON.stringify(chunks) !== JSON.stringify(item.chunks)) {
      changed += 1;
    }
    return { ...(entry as Record<string, unknown>), chunks };
  });

  if (changed === 0) {
    logger.info("bundle_chunks_unchanged", { items: items.length });
    return;
  }

  const next = { ...bundle, generatedAt: new Date().toISOString(), items };
  await writeFile(bundlePath, `${JSON.stringify(next, null, 2)}\n`, "utf8");
  logger.info("bundle_chunks_rebuilt", { items: items.length, changed, path: "web/public/content/dua.json" });
}

main().catch((error: unknown) => {
  logger.error("bundle_rechunk_failed", { error: error instanceof Error ? error.message : "unknown error" });
  process.exitCode = 1;
});
