import { existsSync } from "node:fs";
import { build, type Rolldown } from "vite";
import { describe, expect, it } from "vitest";

const isMade = (result: unknown): result is Rolldown.RolldownOutput => typeof result === "object" && result !== null && "output" in result;

async function buildApp(): Promise<ReadonlyMap<string, string>> {
  const result = await build({ configFile: "web/vite.config.ts", logLevel: "silent", build: { write: false } });
  if (!isMade(result)) {
    throw new Error("The build gave no files.");
  }
  return new Map(result.output.map((file) => [file.fileName, file.type === "chunk" ? file.code : `${file.source}`]));
}

describe("the offline build", () => {
  it("knows every file of the app and asks for the first letters early", async () => {
    const made = await buildApp();
    const worker = made.get("sw.js") ?? "";
    const files = JSON.parse(worker.match(/^const FILES = (\[[^\]]*\]);$/mu)?.[1] ?? "[]") as readonly string[];

    expect(worker).toMatch(/^const VERSION = "[0-9a-f]{12}";$/mu);
    const built = [...made.keys()].filter((file) => file !== "index.html" && file !== "sw.js");
    expect(built.length).toBeGreaterThan(10);
    expect(files).toEqual(expect.arrayContaining(["/", "/content/dua.json", ...built.map((file) => `/${file}`)]));
    for (const file of files.filter((one) => one !== "/" && !one.startsWith("/assets/"))) {
      expect(existsSync(`web/public${file}`), file).toBe(true);
    }

    const page = made.get("index.html") ?? "";
    expect(page.match(/rel="preload" href="\/assets\/(?:andika-latin-400|fredoka-latin-600)[^"]+\.woff2"/gu)).toHaveLength(2);
  }, 30_000);
});
