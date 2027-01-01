import { useEffect, useRef } from "react";
import type { PublicDuaDetail } from "../content/dua-api.js";
import { ChildIcon } from "./child-icon.js";
import { LatinText } from "./latin-text.js";

/** Meaning and source of a doa, one tap away from every child screen. */
export function DuaSheetButton({ dua }: { readonly dua: PublicDuaDetail }) {
  const dialog = useRef<HTMLDialogElement>(null);

  // A lesson can move on under an open sheet; the next doa starts with it closed.
  useEffect(() => {
    const opened = dialog.current;
    return () => opened?.close();
  }, [dua.id]);

  return (
    <>
      <button aria-label="Arti dan sumber doa" className="round-button" onClick={() => dialog.current?.showModal()} type="button">
        <ChildIcon name="info" />
      </button>
      <dialog
        aria-labelledby="dua-sheet-title"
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
            <h2 id="dua-sheet-title">{dua.title}</h2>
            <button aria-label="Tutup" className="round-button" onClick={() => dialog.current?.close()} type="button">
              <ChildIcon name="tutup" />
            </button>
          </div>
          <p className="arabic is-long" dir="rtl" lang="ar">{dua.arabic}</p>
          <p className="dua-sheet-latin"><LatinText text={dua.latin} /></p>
          <h3>Arti</h3>
          <p>{dua.translation}</p>
          <h3>Sumber</h3>
          <p className="dua-sheet-source">{dua.source}</p>
        </div>
      </dialog>
    </>
  );
}
