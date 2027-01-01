import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";

const workerFile = fileURLToPath(new URL("./worker.js", import.meta.url));

/** Files from the public folder that the app needs without a signal. */
const publicFiles = ["/content/dua.json", "/brand/tanda-120.png", "/manifest.webmanifest"];

/** Letters on the first screen. They load with the page instead of after its styles. */
const firstFonts = ["fredoka-latin-600", "andika-latin-400"];

/**
 * Writes `sw.js` with the exact files of this build in it, and asks the browser
 * for the first fonts early.
 */
export function offlineApp(): Plugin {
  let publicFolder = "";
  return {
    name: "offline-app",
    apply: "build",
    enforce: "post",
    configResolved(config) {
      publicFolder = config.publicDir;
    },
    async generateBundle(_options, bundle) {
      const page = bundle["index.html"];
      if (page?.type !== "asset") {
        this.error("The offline worker needs index.html, and this build has none.");
      }
      const built = Object.keys(bundle).filter((file) => file !== "index.html" && !file.endsWith(".map"));
      const files = ["/", ...built.sort().map((file) => `/${file}`), ...publicFiles];
      const worker = await readFile(workerFile, "utf8");

      const version = createHash("sha256").update(files.join("\n")).update(page.source).update(worker);
      for (const file of publicFiles) {
        version.update(await readFile(join(publicFolder, file)));
      }

      this.emitFile({
        type: "asset",
        fileName: "sw.js",
        source: [
          `const VERSION = ${JSON.stringify(version.digest("hex").slice(0, 12))};`,
          `const FILES = ${JSON.stringify(files, null, 2)};`,
          "",
          worker,
        ].join("\n"),
      });
    },
    transformIndexHtml: {
      order: "post",
      handler(_html, { bundle }) {
        return Object.keys(bundle ?? {})
          .filter((file) => firstFonts.some((font) => file.includes(font)))
          .map((file) => ({
            tag: "link",
            attrs: { rel: "preload", href: `/${file}`, as: "font", type: "font/woff2", crossorigin: "" },
            injectTo: "head",
          }));
      },
    },
  };
}
