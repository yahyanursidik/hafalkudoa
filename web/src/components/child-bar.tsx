import type { ReactNode } from "react";
import { Link } from "react-router";
import { ChildIcon } from "./child-icon.js";

/** The one fixed strip on a child's screen: way home, where we are, and help. */
export function ChildBar({
  start,
  children,
  end,
}: {
  readonly start: ReactNode;
  readonly children?: ReactNode;
  readonly end: ReactNode;
}) {
  return (
    <header className="child-bar">
      {start}
      <div className="child-bar-middle">{children}</div>
      {end}
    </header>
  );
}

export function HomeLink() {
  return (
    <Link aria-label="Kembali ke rumah" className="round-button" to="/">
      <ChildIcon name="rumah" />
    </Link>
  );
}
