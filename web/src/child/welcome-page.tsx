import { startTransition, useState } from "react";

import { HomeScreenNote } from "../components/home-screen-note.js";
import { useProgress } from "../components/progress-provider.js";
import { usePage } from "../components/use-page.js";
import { learningModes, modeNames, type LearningMode, type PictureId } from "../content/lessons.js";
import { Roof, Sky, skyAt } from "../illustrations/house-frame.js";
import { Picture } from "../illustrations/picture.js";

const choices: Readonly<Record<LearningMode, { readonly picture: PictureId; readonly about: string }>> = {
  paud: { picture: "makan", about: "Belajar dari suara dan gambar. Pendamping yang membacakan." },
  sd: { picture: "buku", about: "Mulai membaca sendiri, sepotong demi sepotong." },
};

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
          <ul aria-labelledby="welcome-level" className="welcome-choices">
            {learningModes.map((mode) => (
              <li key={mode}>
                <button
                  className="welcome-choice wakes"
                  onClick={() => startTransition(() => setUp(name, mode))}
                  type="button"
                >
                  <span className="welcome-picture"><Picture id={choices[mode].picture} /></span>
                  <span className="welcome-about">
                    <strong>{modeNames[mode].name} <small>{modeNames[mode].ages}</small></strong>
                    <span>{choices[mode].about}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="welcome-note">
            Jenjang bisa diganti kapan saja di area pendamping: tekan dan tahan gambar gembok di rumah.
            Nama dan catatan hanya disimpan di perangkat ini.
          </p>
        </div>
      </div>
    </main>
  );
}
