import { learningModes, modeNames, type LearningMode, type PictureId } from "../content/lessons.js";
import { Picture } from "../illustrations/picture.js";

const choices: Readonly<Record<LearningMode, { readonly picture: PictureId; readonly about: string }>> = {
  paud: { picture: "makan", about: "Belajar dari suara dan gambar. Pendamping yang membacakan." },
  sd: { picture: "buku", about: "Mulai membaca sendiri, sepotong demi sepotong." },
};

/** The two doors into the house. */
export function LevelChoices({
  current,
  labelledBy,
  onChoose,
}: {
  /** The level in use, once there is one. */
  readonly current?: LearningMode;
  readonly labelledBy: string;
  readonly onChoose: (mode: LearningMode) => void;
}) {
  return (
    <ul aria-labelledby={labelledBy} className="welcome-choices">
      {learningModes.map((mode) => (
        <li key={mode}>
          <button
            className={`welcome-choice wakes${mode === current ? " is-current" : ""}`}
            onClick={() => onChoose(mode)}
            type="button"
          >
            <span className="welcome-picture"><Picture id={choices[mode].picture} /></span>
            <span className="welcome-about">
              <strong>{modeNames[mode].name} <small>{modeNames[mode].ages}</small></strong>
              <span>{choices[mode].about}</span>
              {mode === current && <span className="welcome-current">Dipakai sekarang</span>}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
