import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";

const source = readFileSync("web/offline/worker.js", "utf8");
const origin = "https://hafalku.test";
const files = ["/", "/assets/index-a1.js", "/content/dua.json"];

type Answer = { readonly body: string; readonly status: number; readonly ok: boolean; clone: () => Answer };
type Fetcher = (request: { readonly url: string }) => Promise<Answer>;

const answer = (body: string, status = 200): Answer => ({ body, status, ok: status < 400, clone: () => answer(body, status) });
const pathOf = (file: string | { readonly url: string }): string => new URL(typeof file === "string" ? file : file.url, origin).pathname;

const online: Fetcher = async ({ url }) => answer(`baru ${pathOf(url)}`);
const offline: Fetcher = async () => {
  throw new TypeError("Failed to fetch");
};

/** Runs the real worker with a pretend browser around it. */
function startWorker(stores = new Map<string, Map<string, Answer>>(), version = "v2") {
  const handlers = new Map<string, (event: unknown) => void>();
  const asked: { readonly path: string; readonly cache: string }[] = [];
  const network = { fetch: online };

  const open = async (name: string) => {
    const store = stores.get(name) ?? new Map<string, Answer>();
    stores.set(name, store);
    return {
      addAll: async (requests: readonly { readonly url: string; readonly cache: string }[]) => {
        for (const request of requests) {
          asked.push({ path: pathOf(request), cache: request.cache });
          store.set(pathOf(request), await network.fetch(request));
        }
      },
      match: async (file: string) => store.get(pathOf(file)),
      put: async (file: string, response: Answer) => void store.set(pathOf(file), response),
    };
  };

  runInNewContext(`const VERSION = ${JSON.stringify(version)}; const FILES = ${JSON.stringify(files)};\n${source}`, {
    URL,
    Request: class {
      readonly url: string;
      readonly cache: string;
      constructor(file: string, { cache }: { readonly cache: string }) {
        this.url = new URL(file, origin).href;
        this.cache = cache;
      }
    },
    caches: { open, keys: async () => [...stores.keys()], delete: async (name: string) => stores.delete(name) },
    fetch: (request: { readonly url: string }) => network.fetch(request),
    self: {
      addEventListener: (name: string, handler: (event: unknown) => void) => handlers.set(name, handler),
      clients: { claim: async () => undefined },
      location: { origin },
      skipWaiting: async () => undefined,
    },
    setTimeout: (run: () => void, wait: number) => setTimeout(run, wait),
  });

  const settle = async (name: string): Promise<void> => {
    let work: Promise<unknown> = Promise.resolve();
    handlers.get(name)?.({ waitUntil: (promise: Promise<unknown>) => (work = promise) });
    await work;
  };
  /** What the page gets, or undefined when the worker leaves the request alone. */
  const request = (path: string, { method = "GET", mode = "cors" } = {}): Promise<Answer> | undefined => {
    let given: Promise<Answer> | undefined;
    handlers.get("fetch")?.({
      request: { url: new URL(path, origin).href, method, mode },
      respondWith: (response: Promise<Answer>) => (given = Promise.resolve(response)),
      waitUntil: () => undefined,
    });
    return given;
  };
  return { asked, network, request, settle, stores };
}

async function installed(stores?: Map<string, Map<string, Answer>>, version?: string) {
  const worker = startWorker(stores, version);
  await worker.settle("install");
  await worker.settle("activate");
  return worker;
}

describe("the offline worker", () => {
  it("stores everything its build is made of", async () => {
    const { asked, stores } = await installed();
    expect([...(stores.get("hafalku-v2")?.keys() ?? [])]).toEqual(files);
    // A built file may come from the browser's own cache. The rest may have changed under the same name.
    expect(asked.map(({ cache, path }) => [path, cache])).toEqual([
      ["/", "no-cache"],
      ["/assets/index-a1.js", "default"],
      ["/content/dua.json", "no-cache"],
    ]);
  });

  it("removes the versions before it", async () => {
    const { stores } = await installed(new Map([["hafalku-v1", new Map([["/", answer("lama")]])]]));
    expect([...stores.keys()]).toEqual(["hafalku-v2"]);
  });

  it("opens every address without a signal", async () => {
    const worker = await installed();
    worker.network.fetch = offline;
    expect((await worker.request("/hafalan/123", { mode: "navigate" }))?.body).toBe("baru /");
    expect((await worker.request("/assets/index-a1.js"))?.body).toBe("baru /assets/index-a1.js");
    expect((await worker.request("/content/dua.json"))?.body).toBe("baru /content/dua.json");
  });

  it("opens the newest page while there is a signal", async () => {
    const worker = await installed();
    worker.network.fetch = async () => answer("lebih baru");
    expect((await worker.request("/", { mode: "navigate" }))?.body).toBe("lebih baru");
  });

  it("opens the stored page when the server is down", async () => {
    const worker = await installed();
    worker.network.fetch = async () => answer("rusak", 503);
    expect((await worker.request("/", { mode: "navigate" }))?.body).toBe("baru /");
  });

  it("does not let a weak signal keep a child waiting", async () => {
    const worker = await installed();
    worker.network.fetch = () => new Promise<never>(() => undefined);
    vi.useFakeTimers();
    try {
      let opened: Answer | undefined;
      void worker.request("/", { mode: "navigate" })?.then((page) => (opened = page));
      await vi.advanceTimersByTimeAsync(2900);
      expect(opened).toBeUndefined();
      await vi.advanceTimersByTimeAsync(200);
      expect(opened?.body).toBe("baru /");
    } finally {
      vi.useRealTimers();
    }
  });

  it("opens the catalogue at once and keeps a corrected one for the next visit", async () => {
    const worker = await installed();
    worker.network.fetch = async () => answer("doa yang sudah diperbaiki");
    expect((await worker.request("/content/dua.json"))?.body).toBe("baru /content/dua.json");
    await vi.waitFor(() => {
      expect(worker.stores.get("hafalku-v2")?.get("/content/dua.json")?.body).toBe("doa yang sudah diperbaiki");
    });
  });

  it("leaves everything else alone", async () => {
    const worker = await installed();
    expect(worker.request("/api/v1/dua")).toBeUndefined();
    expect(worker.request("https://contoh.test/content/dua.json")).toBeUndefined();
    expect(worker.request("/", { method: "POST", mode: "navigate" })).toBeUndefined();
  });
});
