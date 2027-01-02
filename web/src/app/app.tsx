import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router";

import { ChildGate } from "../child/child-gate.js";
import { HomePage } from "../child/home-page.js";
import { LessonPage } from "../child/lesson-page.js";
import { RoomPage } from "../child/room-page.js";
import { StartPage } from "../child/start-page.js";
import { WelcomePage } from "../child/welcome-page.js";
import { ProgressProvider, useProgress } from "../components/progress-provider.js";
import { PictureDefinitions } from "../illustrations/picture.js";
import { PageGuard } from "./page-guard.js";
import { ScrollMemory } from "./scroll-memory.js";
import { movedRoutes, routes } from "./routes.js";

/*
 * The child's pages ship together, so a tap never waits for the network.
 * Pages for the companion arrive when they are first opened.
 */
const CompanionShell = lazy(async () => ({ default: (await import("../companion/companion-shell.js")).CompanionShell }));
const CompanionPage = lazy(async () => ({ default: (await import("../companion/companion-page.js")).CompanionPage }));
const VoicesPage = lazy(async () => ({ default: (await import("../companion/voices-page.js")).VoicesPage }));
const VoicePage = lazy(async () => ({ default: (await import("../companion/voice-page.js")).VoicePage }));
const ChildrenPage = lazy(async () => ({ default: (await import("../companion/children-page.js")).ChildrenPage }));
const SettingsPage = lazy(async () => ({ default: (await import("../companion/settings-page.js")).SettingsPage }));
const CataloguePage = lazy(async () => ({ default: (await import("../companion/catalogue-page.js")).CataloguePage }));
const ReaderPage = lazy(async () => ({ default: (await import("../companion/reader-page.js")).ReaderPage }));

/** Settings and recordings belong to a child, so there has to be one. */
function CompanionGate() {
  const { child, state } = useProgress();
  return child && state.isSetUp ? <Outlet /> : <WelcomePage />;
}

export function App() {
  return (
    <ProgressProvider>
      <PictureDefinitions />
      <BrowserRouter>
        <ScrollMemory />
        <PageGuard>
          {/* One boundary for every page keeps the old page up until the next one is ready. */}
          <Suspense fallback={<p className="page-waiting" role="status">Membuka halaman…</p>}>
            <Routes>
              <Route element={<ChildGate />}>
                <Route element={<HomePage />} path={routes.home} />
                <Route element={<RoomPage />} path={routes.room} />
                <Route element={<LessonPage />} path={routes.lesson} />
              </Route>
              <Route element={<StartPage />} path={routes.start} />
              <Route element={<CompanionGate />}>
                <Route element={<CompanionShell />}>
                  <Route element={<CompanionPage />} path={routes.companion} />
                  <Route element={<VoicesPage />} path={routes.voices} />
                  <Route element={<VoicePage />} path={routes.voice} />
                  <Route element={<ChildrenPage />} path={routes.children} />
                  <Route element={<SettingsPage />} path={routes.settings} />
                </Route>
              </Route>
              <Route element={<CompanionShell />}>
                <Route element={<CataloguePage />} path={routes.catalogue} />
                <Route element={<ReaderPage />} path={routes.reader} />
              </Route>
              {Object.entries(movedRoutes).map(([from, to]) => (
                <Route element={<Navigate replace to={to} />} key={from} path={from} />
              ))}
              <Route element={<Navigate replace to={routes.home} />} path="*" />
            </Routes>
          </Suspense>
        </PageGuard>
      </BrowserRouter>
    </ProgressProvider>
  );
}
