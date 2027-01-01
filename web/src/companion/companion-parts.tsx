import { useRef, type ReactNode, type RefObject } from "react";
import { Link } from "react-router";

import { routes } from "../app/routes.js";
import { LearningIcon } from "../components/learning-icon.js";
import { usePage } from "../components/use-page.js";

export const arabicSizes = [
  { value: "small", label: "Kecil" },
  { value: "medium", label: "Sedang" },
  { value: "large", label: "Besar" },
] as const;

export function PageHeading({
  children,
  heading,
  title,
}: {
  readonly children?: ReactNode;
  readonly heading: RefObject<HTMLHeadingElement | null>;
  readonly title: string;
}) {
  return (
    <header className="companion-heading">
      <h1 ref={heading} tabIndex={-1}>{title}</h1>
      {children}
    </header>
  );
}

/** An address that leads to no doa, for example an old link. */
export function DuaNotFound() {
  const heading = usePage("Doa tidak ditemukan");
  return (
    <PageHeading heading={heading} title="Doa tidak ditemukan">
      <p>Alamat ini tidak menuju ke doa mana pun. Cari doanya di daftar semua doa.</p>
      <Link className="plain-button is-main" to={routes.catalogue}>Buka semua doa</Link>
    </PageHeading>
  );
}

export function BackToCompanion() {
  return (
    <Link className="back-link" to={routes.companion}>
      <LearningIcon name="arrowLeft" />
      <span>Area pendamping</span>
    </Link>
  );
}

/** Nothing on this device is removed by a single tap. */
export function ConfirmButton({
  children,
  confirmLabel,
  onConfirm,
  question,
  title,
}: {
  /** What the button says before anything is asked. */
  readonly children: ReactNode;
  readonly confirmLabel: string;
  readonly onConfirm: () => void;
  readonly question: string;
  readonly title: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button className="plain-button is-danger" onClick={() => dialog.current?.showModal()} type="button">{children}</button>
      <dialog aria-label={title} className="confirm-dialog" ref={dialog}>
        <h2>{title}</h2>
        <p>{question}</p>
        <div className="confirm-actions">
          <button autoFocus className="plain-button" onClick={() => dialog.current?.close()} type="button">Batal</button>
          <button
            className="plain-button is-danger is-solid"
            onClick={() => {
              dialog.current?.close();
              onConfirm();
            }}
            type="button"
          >
            {confirmLabel}
          </button>
        </div>
      </dialog>
    </>
  );
}

/** A short set of answers, exactly one of them chosen. */
export function Choices<Value extends string | number>({
  label,
  onChoose,
  options,
  value,
}: {
  readonly label: string;
  readonly onChoose: (value: Value) => void;
  readonly options: readonly { readonly value: Value; readonly label: string; readonly note?: string }[];
  readonly value: Value;
}) {
  return (
    <div aria-label={label} className="companion-choices" data-count={options.length} role="group">
      {options.map((option) => (
        <button
          aria-pressed={option.value === value}
          className="companion-choice"
          key={option.value}
          onClick={() => onChoose(option.value)}
          type="button"
        >
          <span>{option.label}</span>
          {option.note && <small>{option.note}</small>}
        </button>
      ))}
    </div>
  );
}

export function Toggle({
  detail,
  isOn,
  label,
  onToggle,
}: {
  readonly detail: string;
  readonly isOn: boolean;
  readonly label: string;
  readonly onToggle: () => void;
}) {
  return (
    <button aria-checked={isOn} className="companion-toggle" onClick={onToggle} role="switch" type="button">
      <span>
        <strong>{label}</strong>
        <small>{detail}</small>
      </span>
      <span aria-hidden="true" className="companion-switch" />
    </button>
  );
}
