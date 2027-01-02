import type { ReactNode } from "react";
import { Link } from "react-router";

import { routes } from "../app/routes.js";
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

/** The way back into the house. It answers even while a page is still moving in: see eager-taps.ts. */
export function HomeLink() {
  return (
    <Link aria-label="Kembali ke rumah" className="round-button way-out" data-answers="early" to={routes.home}>
      <ChildIcon name="rumah" />
      <span>Rumah</span>
    </Link>
  );
}

/** Out of the house, to choose another child or level. */
export function ExitLink() {
  return (
    <Link aria-label="Keluar ke halaman awal" className="round-button way-out" to={routes.start}>
      <ChildIcon name="keluar" />
      <span>Keluar</span>
    </Link>
  );
}
