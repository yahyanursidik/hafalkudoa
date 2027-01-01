import { useEffect, useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router";

const places = new Map<string, number>();

/** A new page starts at its top, and going back returns to where one was. */
export function ScrollMemory() {
  const { pathname } = useLocation();
  const kind = useNavigationType();

  useLayoutEffect(() => {
    // A replaced address is the same page with another filter: stay put.
    if (kind !== "REPLACE") {
      window.scrollTo(0, kind === "POP" ? (places.get(pathname) ?? 0) : 0);
    }
  }, [kind, pathname]);

  useEffect(() => {
    const remember = (): void => void places.set(pathname, window.scrollY);
    window.addEventListener("scroll", remember, { passive: true });
    return () => window.removeEventListener("scroll", remember);
  }, [pathname]);

  return null;
}
