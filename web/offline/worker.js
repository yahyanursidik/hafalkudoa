/*
 * Offline support. The build writes two lines above this file: VERSION, a name
 * that changes with every build, and FILES, everything that build is made of.
 *
 * One visit is enough. Pages, letters, and the catalogue are stored together,
 * so a child without a signal can open every doa, and the files of one build
 * are never mixed with those of another.
 */
const CACHE = `hafalku-${VERSION}`;
const CATALOGUE = "/content/dua.json";

/** How long a page waits for a weak signal before the stored one opens. */
const PATIENCE = 3000;

const stored = (file) => caches.open(CACHE).then((cache) => cache.match(file));

self.addEventListener("install", (event) => {
  // Built files carry their version in their name. The others are checked with the server.
  const requests = FILES.map((file) => new Request(file, { cache: file.startsWith("/assets/") ? "default" : "no-cache" }));
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(requests)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

/** The newest page when the network answers in time, and the stored one when it does not. */
async function openPage(request) {
  const fresh = fetch(request).then((response) => {
    if (response.status >= 500) {
      throw new Error(`The server answered ${response.status}.`);
    }
    return response;
  });
  const late = new Promise((resolve) => setTimeout(resolve, PATIENCE)).then(async () => (await stored("/")) ?? fresh);
  try {
    return await Promise.race([fresh, late]);
  } catch (error) {
    const page = await stored("/");
    if (page) {
      return page;
    }
    throw error;
  }
}

/** Opens from the store at once, and keeps a fresh copy behind it, so a corrected doa reaches every device. */
async function openCatalogue(event) {
  const fresh = fetch(event.request).then(async (response) => {
    if (response.ok) {
      const cache = await caches.open(CACHE);
      await cache.put(CATALOGUE, response.clone());
    }
    return response;
  });
  event.waitUntil(fresh.catch(() => undefined));
  return (await stored(CATALOGUE)) ?? fresh;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const { origin, pathname } = new URL(request.url);
  if (request.method !== "GET" || origin !== self.location.origin) {
    return;
  }
  if (request.mode === "navigate") {
    event.respondWith(openPage(request));
  } else if (pathname === CATALOGUE) {
    event.respondWith(openCatalogue(event));
  } else if (FILES.includes(pathname)) {
    event.respondWith(stored(pathname).then((file) => file ?? fetch(request)));
  }
});
