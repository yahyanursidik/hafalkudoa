import { useState } from "react";
import { Link, Outlet } from "react-router";

import { routes } from "../app/routes.js";
import { Brand } from "../components/brand.js";
import { ChildIcon } from "../components/child-icon.js";
import "../styles/companion.css";

/** Lets a page ask for everything around it to step aside. */
export type FocusMode = {
  readonly isFocusMode: boolean;
  readonly setFocusMode: (next: boolean) => void;
};

/** Calm pages for the grown-up: paper, text, and one way back to the house. */
export function CompanionShell() {
  const [isFocusMode, setFocusMode] = useState(false);

  return (
    <div className="companion-frame">
      {!isFocusMode && (
        <header className="companion-header">
          <Link aria-label="Hafalku Doa, area pendamping" className="companion-brand" to={routes.companion}>
            <Brand />
          </Link>
          <Link className="companion-home" to={routes.home}>
            <ChildIcon name="rumah" />
            <span>Rumah anak</span>
          </Link>
        </header>
      )}
      <main className="companion-main">
        <Outlet context={{ isFocusMode, setFocusMode } satisfies FocusMode} />
      </main>
    </div>
  );
}
