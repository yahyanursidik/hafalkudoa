import { Navigate, useNavigate } from "react-router";

import { routes } from "../app/routes.js";
import { ChildBar, HomeLink } from "../components/child-bar.js";
import { HoldLock } from "../components/hold-lock.js";
import { useProgress } from "../components/progress-provider.js";
import { usePage } from "../components/use-page.js";
import { modeNames } from "../content/lessons.js";
import { childLabel } from "../content/progress.js";
import { Roof, Sky, skyAt } from "../illustrations/house-frame.js";
import { LevelChoices } from "./level-choices.js";

/** Outside the house again: who is learning, and at which level. */
export function StartPage() {
  const { child, editChild, selectChild, state } = useProgress();
  const navigate = useNavigate();
  const heading = usePage("Halaman awal");
  const sky = skyAt(new Date());

  if (!child || !state.isSetUp) {
    return <Navigate replace to={routes.home} />;
  }
  const hasMore = state.children.length > 1;
  const enter = (): void => void navigate(routes.home);

  return (
    <main className="welcome is-return" data-sky={sky}>
      <Sky time={sky} />
      <ChildBar end={<HoldLock />} start={<HomeLink />} />
      <div className="welcome-house">
        <Roof isBright />
        <div className="welcome-wall">
          <h1 ref={heading} tabIndex={-1}>Rumah Doa</h1>
          {hasMore && (
            <>
              <h2 id="start-child">Siapa yang mau belajar?</h2>
              <ul aria-labelledby="start-child" className="child-choices">
                {state.children.map((one) => (
                  <li key={one.id}>
                    <button
                      aria-pressed={one.id === child.id}
                      className="child-choice"
                      onClick={() => {
                        selectChild(one.id);
                        enter();
                      }}
                      type="button"
                    >
                      <span>{childLabel(one, state.children)}</span>
                      <small>{modeNames[one.mode].name}</small>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
          <h2 id="start-level">
            {hasMore ? `Atau pilih jenjang untuk ${childLabel(child, state.children)}` : "Mau belajar di jenjang apa?"}
          </h2>
          <LevelChoices
            current={child.mode}
            labelledBy="start-level"
            onChoose={(mode) => {
              editChild(child.id, { mode });
              enter();
            }}
          />
          <p className="welcome-note">
            Pindah jenjang tidak menghapus catatan hafalan. Untuk menambah anak atau merekam suara, tekan dan tahan gambar gembok.
          </p>
        </div>
      </div>
    </main>
  );
}
