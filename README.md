# Doa & Dzikir Anak (Hafalku Doa)

A web app that helps young children learn everyday doa with a companion, at two levels: PAUD (3–6) and SD awal (6–9).
React in the browser; TypeScript, Vercel Functions, Neon PostgreSQL, and Zod behind it. Product rules and the decisions
behind them are in [00-README.md](00-README.md).

## Setup

Requires Node.js 22.22 or newer.

1. Copy `.env.example` to `.env` and set a Neon `DATABASE_URL`.
2. Install dependencies with `npm install`.
3. Apply foundation migrations with `npm run db:migrate`.
4. Run locally with `npm run dev:web`, then call `GET /api/v1/health`.

The health endpoint always returns `200` once the shipped catalogue loads, and reports the database separately as `ok`, `unavailable`, or `not-configured`. A database outage is visible there without taking the site down.

## Commands

- `npm run lint`
- `npm run typecheck`
- `npm test`
- `npm run build`
- `npm run db:migrate`

`tsc` comes from TypeScript 7 (`@typescript/native`). The package named `typescript`
is an alias to TypeScript 6 on purpose: typescript-eslint still needs the compiler API
that version 7 does not ship. Drop the alias once typescript-eslint supports 7.

There are no audio endpoints on purpose: a companion's recording never leaves the device.

## Web app

The app lives in `web/`. It is plain React with React Router, without an admin framework or an animation library. Its doa
come from one file that ships with the app.

- `npm run dev:web` starts the Vite development server.
- `npm run build:web` creates the production bundle in `dist/web`.

| Folder | What it holds |
|---|---|
| `web/src/app` | addresses, page guard, scroll memory, reload after an update |
| `web/src/child` | the house, its rooms, and the PAUD and SD awal lesson steps |
| `web/src/companion` | recording studio, children, settings, catalogue, reader |
| `web/src/content` | the rules, free of any browser code and covered by tests: paths, steps, scheduling, familiar words |
| `web/src/illustrations` | six places and 26 pictures, drawn as SVG |
| `web/src/voice` | recording, storage, and playback |
| `web/src/styles` | tokens, styles, and every motion |
| `web/offline` | the service worker, and the build step that lists its files |

## Public doa catalogue

The public API exposes only `ACTIVE` doa at `GET /api/v1/dua` and `GET /api/v1/dua/:id`. The web app reads the same items from the shipped bundle and checks that every one has its Arabic, Latin, translation, and source before rendering anything. The companion's catalogue at `/doa` shows 12 entries at a time.

The current production import has 225 public items. eQuran IDs 42 and 144 remain excluded because the observed upstream payload has mandatory fields empty: Latin and translation for 42; source/reference for 144.

`vercel.json` builds the Vite bundle into `dist/web` and rewrites only non-`/api` browser routes to the SPA entry. API requests continue to resolve through the serverless functions under `/api`. Files under `/assets` carry their version in their name, so they are cached for a year, and a missing one answers `404`. A page left open during a deploy then reloads itself once instead of reading HTML as code.

## Content review workflow

`doa:sync` stores raw upstream data and creates only `REVIEW_REQUIRED` candidates. A reviewer must inspect a candidate through `doa:review <candidate-id>`, run `doa:approve <candidate-id>`, then explicitly run `doa:activate <candidate-id> --confirm`. Sync never activates content.

## Curation layer (kid path)

The catalogue is a clone of the upstream eQuran doa collection, which already
carries Hisnul Muslim and salafi takhrij in `source_reference`. Nothing in that
content is rewritten. Instead, `dua_curation` stores presentation metadata next
to each ACTIVE item:

- `audience` — `KIDS` (everyday doa a child can own), `FAMILY` (learn with a
  parent), `ADULT` (jenazah, hutang, musuh, pernikahan; kept for parents)
- `chapter` / `chapter_order` — the upstream group, ordered along a child's day
  (tidur → wudhu → adzan → shalat → makan → …)
- `difficulty` — 1–3, derived from the Arabic word count only
- `curation_rule` — which rule produced the decision, so a reviewer can audit it

`dua_chunks` stores memorisation chunks as offsets into the canonical Arabic
string plus the matching Latin words. The Arabic text is never re-spaced.

Word counts differ between the two scripts ("الْحَمْدُ لِلَّهِ الَّذِي" is one Latin word), so
`src/content/transliteration.ts` lines them up by their consonants, and
`src/content/chunking.ts` picks the stops: at a pause where there is one, never
after a word that leans on the next, and never between "laa" and its "illaa".
The stops are a teaching aid and still need a reviewer's eye.

Both tables are fully derived and safe to rebuild:

- `npm run doa:curate` — dry run, prints the plan per chapter
- `npm run doa:curate-apply` — rebuild `dua_curation`
- `npm run doa:chunks` — rebuild `dua_chunks`
- `npm run doa:rechunk` — rebuild only the chunks inside the shipped bundle, no
  database needed; run `doa:chunks` too before the next `doa:export`
- `npm run doa:curation-report` — coverage per audience

Current plan: 131 KIDS, 43 FAMILY, 51 ADULT across 44 chapters, 1053 chunks.

Rules are keyword-based and deterministic, so a re-run after a sync is a
reviewable diff. Manual reviewer overrides are not supported yet — an override
table must be added before a human decision can survive a rebuild.

## Read API

- `GET /api/v1/dua` — ACTIVE list, ordered by the curation path; optional
  `?audience=KIDS|FAMILY|ADULT|ALL` (an unknown value returns `400`)
- `GET /api/v1/dua/:id` — detail, including `curation` and `chunks`; a
  non-UUID id returns `404` instead of reaching the database
- `GET /api/v1/dua/chapters` — chapters with total and kid counts
- `GET /api/v1/dua/groups`, `GET /api/v1/dua/tags`, `GET /api/v1/health`

`vite --config web/vite.config.ts` serves these same handlers locally from an
explicit route table; any other `/api/` path returns `404` rather than the SPA
shell.

## Deploy (Vercel)

The `invalid_function_runtime` failure from the first deploy came from a
`functions` block in `vercel.json` pinning `"runtime": "nodejs22.x"`. Vercel
expects a versioned runtime package there, not a Node label, so the block was
removed (commit `53d3108`) and the project now uses the default Node runtime
that `engines.node` selects. The current `vercel.json` needs no `functions` key.

The deployment needs no environment variable. Reads come from the bundle that
ships with it, so `DATABASE_URL` is optional and only decides whether
`GET /api/v1/health` reports the authoring database as `ok` or `not-configured`.

Deploy (step 1 needs an interactive terminal for the browser login):

```
vercel login
vercel deploy --prod
```

The project was created through the CLI and is not linked to the GitHub repo,
so a push does not deploy. Connect the repo in the Vercel dashboard if you want
every push to `main` to ship.

Migrations do not run during the Vercel build. Apply them from a machine that
has `.env.local`:

```
npm run db:migrate
```

## Static catalogue bundle (no runtime dependency)

The browser does not call an API to read doa. `web/public/content/dua.json`
ships with the app and holds the whole curated catalogue — Arabic, Latin,
translation, source, tags, curation, and memorisation chunks — so the doa open
even when Neon or the serverless functions are down. eQuran is only ever
contacted by `doa:sync`, never by the browser.

- `npm run doa:export` regenerates the bundle from the reviewed ACTIVE rows
- the bundle is committed, so content changes show up as a reviewable git diff
- the Vercel build does not regenerate it and needs no database access

Re-run the export after any content change:

```
npm run doa:sync   # optional, only when pulling upstream changes
npm run doa:curate-apply
npm run doa:chunks
npm run doa:export
```

The read API under `/api/v1/*` serves the same bundle, so no read path touches
Neon and `DATABASE_URL` is not required to run the deployment. Neon is only
needed by the authoring commands (`doa:sync`, `doa:curate-apply`, `doa:chunks`,
`doa:export`), which run from a developer machine.

## Rumah Doa

A companion picks a level once. After that the child moves through a place instead of a menu: house → room → doa. The
button at the top left always leads one place back out.

**House** (`/`) — six places on one screen. At most one of them invites: a review that is due, or else the next doa on
the path. Once the day's target is met, nothing invites (`web/src/content/today.ts`).

**Room** (`/ruang/:place`) — the doa of that place as picture frames, each with its lamp.

**Start** (`/mulai`) — outside the house again, behind "Keluar": who is learning, and at which level. Changing the level
keeps the record.

**Lesson** (`/hafalan/:id`) — one step per screen. Which steps appear depends on how well the doa sits
(`web/src/content/lesson-flow.ts`):

| | New, or not recalled yet | Recalled before | Memorised |
|---|---|---|---|
| PAUD | listen three times, when, same words or meaning, can you, lamp | listen once, when, can you, lamp | can you, lamp |
| SD awal | start, tap for the meaning, match, less help, how was it, lamp | match, less help, how was it, lamp | less help, how was it, lamp |

The two paths, 20 doa for PAUD and 26 for SD awal, are in `web/src/content/lessons.ts`: place, picture, short label, and
the sentence that says when a doa is read. Both cover the daily round, from waking up to going to sleep, and a test keeps
it that way. For SD awal the translation is cut to match the chunks. Joined together the cuts must equal the catalogue
translation letter for letter, and a test fails when they do not.

### Scheduling

Three answers, and none of them is a penalty (`web/src/content/progress.ts`):

- **Lancar** — back after 1, 2, 4, 7, 15, then 30 days. Only the first "lancar" of a day counts.
- **Sedikit lupa** — back tomorrow, and the count stays where it was.
- **Masih perlu bantuan** — back tomorrow, and the count starts again.

Three "lancar" on different days, with no "masih perlu bantuan" in between, count as memorised. A doa's lamp glows after
its first practice and shines once it is memorised. Forgetting can dim a lamp, never turn it off.

### Companion area

`/pendamping` opens by holding the lock for about a second. A keyboard or a screen reader opens it at once.

- **Rekam suara** — one take per doa, with a tap at every new part. "Dengar" then plays that voice and lights the part
  being said. Without a recording, the words light up one by one for the companion to read aloud. There is no synthetic
  voice, no speech recognition, and no scoring.
- **Anak dan jenjang** — several children, each with their own level, notes, and settings.
- **Pengaturan** — daily target, Arabic size, and removing data.
- **Semua doa** — the whole catalogue with search, and a reader with Latin large, small, or hidden, Latin above or below
  the Arabic, the meaning, colour guidance, and focus mode. The source is always on the page.

### Pictures and motion

Pictures answer "when is this doa read?" with objects and places only, and none of them has the shape of a bell or a
cross. All motion is CSS, with React's
`<ViewTransition>` between pages, and it stops when the device asks for reduced motion. The letters are Andika,
Scheherazade New, and Fredoka under the SIL Open Font License (`web/public/lisensi-huruf.txt`) and ship with the app.

### Eager taps

Small hands tap twice. Taps in quick succession on one spot count as one, so no step is skipped and no page opens by
accident. The way home answers even while a page is still moving in (`web/src/app/eager-taps.ts`).

### Privacy

Names, notes, and settings live in `localStorage` under `hafalku.progress.v2`, and recordings in the IndexedDB database
`hafalku-suara`. There is no account and nothing leaves the device. A record from 0.2 (`hafalku.progress.v1`) is carried
over on the first visit. If storage is unavailable, the app says so in the companion area and stays fully usable — only
the record is lost when the tab closes.

On iPhone and iPad an app on the home screen has its own storage, apart from the browser, and a browser tab can lose its
data after a week without a visit. The app therefore asks a companion there to add it to the home screen first.

### Offline

`npm run build:web` writes `sw.js` from `web/offline/worker.js`, with a version and the list of every file in that build.
One visit stores them all, so every page opens without a signal, including pages that were never opened before. Each
build has its own cache, and the older one is removed when the new one takes over.

Pages ask the network first and open from the cache when it stays silent for 3 seconds. The catalogue opens from the
cache and is refreshed behind it, so a corrected doa reaches installed devices on a later visit.

With `manifest.webmanifest` the app installs to a phone home screen. The service worker only registers in a production
build, so `npm run dev:web` is never served from a stale cache.

## Releases and versioning

Current version: **0.2.0**. See [CHANGELOG.md](CHANGELOG.md) for release notes,
verification results, and the versioning policy. The package and lockfile versions
must match. Releases use annotated Git tags such as `v0.2.0` on the merged main
branch, with the same notes available in the GitHub release.
