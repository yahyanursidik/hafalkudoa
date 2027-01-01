import { useRef } from "react";

import { ChildIcon } from "../components/child-icon.js";
import { useProgress } from "../components/progress-provider.js";
import { modeNames } from "../content/lessons.js";
import { childLabel } from "../content/progress.js";

/** Brothers and sisters share a phone, and each keeps their own lamps. */
export function ChildSwitcher() {
  const { child, selectChild, state } = useProgress();
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button aria-label="Ganti anak" className="round-button" onClick={() => dialog.current?.showModal()} type="button">
        <ChildIcon name="anak" />
      </button>
      <dialog
        aria-labelledby="child-switcher-title"
        className="dua-sheet"
        onClick={(event) => {
          if (event.target === dialog.current) {
            dialog.current?.close();
          }
        }}
        ref={dialog}
      >
        <div className="dua-sheet-body">
          <div className="dua-sheet-top">
            <h2 id="child-switcher-title">Siapa yang belajar?</h2>
            <button aria-label="Tutup" className="round-button" onClick={() => dialog.current?.close()} type="button">
              <ChildIcon name="tutup" />
            </button>
          </div>
          <ul className="child-choices">
            {state.children.map((one) => (
              <li key={one.id}>
                <button
                  aria-pressed={one.id === child?.id}
                  className="child-choice"
                  onClick={() => {
                    selectChild(one.id);
                    dialog.current?.close();
                  }}
                  type="button"
                >
                  <span>{childLabel(one, state.children)}</span>
                  <small>{modeNames[one.mode].name}</small>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  );
}
