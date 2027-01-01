import { useLayoutEffect, useRef, type RefObject } from "react";

type Heading = RefObject<HTMLHeadingElement | null>;

/** The strip around a phone's clock takes over the colour at the top of the page. */
function colourStatusBar(): void {
  const page = document.querySelector("main");
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  const colour = page && getComputedStyle(page).getPropertyValue("--page-top").trim();
  if (meta && colour) {
    meta.content = colour;
  }
}

/**
 * Names the page and moves reading focus to its heading, so a screen reader
 * announces each new page and a keyboard starts from its top. Both hooks here
 * run as the page appears: a plain effect waits until the motion is over.
 */
export function usePage(title: string): Heading {
  const heading = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    document.title = title ? `${title} · Hafalku Doa` : "Hafalku Doa";
    colourStatusBar();
    heading.current?.focus({ preventScroll: true });
  }, [title]);

  return heading;
}

/** A page can hold several screens. Each starts at its title, however far the last was scrolled. */
export function useScreen(heading: Heading, screen: string | number): void {
  useLayoutEffect(() => {
    const title = heading.current;
    title?.closest(".lesson-panel")?.scrollTo(0, 0);
    title?.focus({ preventScroll: true });
  }, [heading, screen]);
}
