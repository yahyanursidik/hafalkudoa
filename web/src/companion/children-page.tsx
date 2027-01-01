import { useState } from "react";

import { useProgress } from "../components/progress-provider.js";
import { usePage } from "../components/use-page.js";
import { learningModes, modeNames, type LearningMode } from "../content/lessons.js";
import { childLabel, summarize, type ChildRecord } from "../content/progress.js";
import { BackToCompanion, Choices, ConfirmButton, PageHeading } from "./companion-parts.js";

const modeOptions = learningModes.map((mode) => ({ value: mode, label: modeNames[mode].name, note: modeNames[mode].ages }));

function ChildCard({ one }: { readonly one: ChildRecord }) {
  const { child, editChild, removeChild, selectChild, state } = useProgress();
  const label = childLabel(one, state.children);
  const isActive = one.id === child?.id;
  const { learning, memorised } = summarize(one);

  return (
    <li className={`companion-card${isActive ? " is-active" : ""}`}>
      <div className="companion-card-top">
        <h2>{label}</h2>
        {isActive ? (
          <p className="companion-now">Sedang belajar</p>
        ) : (
          <button className="plain-button" onClick={() => selectChild(one.id)} type="button">Pilih {label}</button>
        )}
      </div>
      <p className="companion-small">{memorised} doa sudah hafal, {learning} sedang dihafal.</p>
      <label className="companion-field">
        <span>Nama panggilan</span>
        <input
          autoComplete="off"
          maxLength={20}
          onBlur={(event) => editChild(one.id, { name: event.target.value })}
          onChange={(event) => editChild(one.id, { name: event.target.value })}
          type="text"
          value={one.name}
        />
      </label>
      <Choices label={`Jenjang ${label}`} onChoose={(mode) => editChild(one.id, { mode })} options={modeOptions} value={one.mode} />
      <ConfirmButton
        confirmLabel="Hapus anak"
        onConfirm={() => removeChild(one.id)}
        question="Nama dan semua catatan hafalannya dihapus dari perangkat ini. Rekaman suara tidak ikut terhapus. Ini tidak bisa dibatalkan."
        title={`Hapus ${label}?`}
      >
        Hapus {label}
      </ConfirmButton>
    </li>
  );
}

export function ChildrenPage() {
  const { addChild, state } = useProgress();
  const heading = usePage("Anak dan jenjang");
  const [name, setName] = useState("");
  const [mode, setMode] = useState<LearningMode>("paud");

  return (
    <article className="companion">
      <BackToCompanion />
      <PageHeading heading={heading} title="Anak dan jenjang">
        <p>Setiap anak punya rumah dan lampunya sendiri. Memindahkan jenjang tidak menghapus catatan hafalan.</p>
      </PageHeading>

      <ul className="companion-cards">
        {state.children.map((one) => <ChildCard key={one.id} one={one} />)}
      </ul>

      <form
        className="companion-section"
        onSubmit={(event) => {
          event.preventDefault();
          addChild(name, mode);
          setName("");
        }}
      >
        <h2>Tambah anak</h2>
        <label className="companion-field">
          <span>Nama panggilan (boleh dikosongkan)</span>
          <input autoComplete="off" maxLength={20} onChange={(event) => setName(event.target.value)} type="text" value={name} />
        </label>
        <Choices label="Jenjang anak baru" onChoose={setMode} options={modeOptions} value={mode} />
        <button className="primary-action" type="submit">Tambah anak</button>
      </form>
    </article>
  );
}
