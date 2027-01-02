import { startTransition, useState } from "react";

import { HomeScreenNote } from "../components/home-screen-note.js";
import { useProgress } from "../components/progress-provider.js";
import { usePage } from "../components/use-page.js";
import { Roof, Sky, skyAt } from "../illustrations/house-frame.js";
import { LevelChoices } from "./level-choices.js";

/** The companion answers one question, and the house opens. */
export function WelcomePage() {
  const { setUp, state } = useProgress();
  const [name, setName] = useState(state.children[0]?.name ?? "");
  const heading = usePage("Selamat datang");
  const sky = skyAt(new Date());
  const hasOldRecord = state.children.some((child) => Object.keys(child.items).length > 0);

  return (
    <main className="welcome" data-sky={sky}>
      <Sky time={sky} />
      <div className="welcome-house">
        <Roof isBright />
        <div className="welcome-wall">
          <h1 ref={heading} tabIndex={-1}>Selamat datang di Rumah Doa</h1>
          <p>Setiap ruangan menyimpan doa untuk saatnya. Doa yang sudah dilatih menyalakan lampunya.</p>
          {hasOldRecord ? (
            <p className="welcome-kept">Catatan hafalan yang lama tetap tersimpan.</p>
          ) : (
            <HomeScreenNote className="welcome-kept" />
          )}

          <label className="welcome-name">
            <span>Nama panggilan anak <small>(boleh dikosongkan)</small></span>
            <input
              autoComplete="off"
              enterKeyHint="done"
              maxLength={20}
              onChange={(event) => setName(event.target.value)}
              type="text"
              value={name}
            />
          </label>

          <h2 id="welcome-level">Anak belajar di jenjang apa?</h2>
          <LevelChoices labelledBy="welcome-level" onChoose={(mode) => startTransition(() => setUp(name, mode))} />
          <p className="welcome-note">
            Jenjang bisa diganti kapan saja: ketuk “Keluar” di rumah untuk kembali ke halaman ini.
            Nama dan catatan hanya disimpan di perangkat ini.
          </p>
        </div>
      </div>
    </main>
  );
}
