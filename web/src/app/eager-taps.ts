export type Tap = { readonly x: number; readonly y: number; readonly time: number };

/** Slower than a small hand that taps again and again, quicker than a second thought. */
const pause = 500;
/** About the width of a finger. */
const reach = 32;

/** Whether a tap still belongs to the press before it: on the same spot, with no pause in between. */
export function isEcho(tap: Tap, before: Tap | undefined): boolean {
  return before !== undefined && tap.time - before.time < pause && Math.hypot(tap.x - before.x, tap.y - before.y) < reach;
}

/** The link marked `data-answers="early"`, when the tap is on it. */
function earlyLinkAt({ x, y }: Tap): HTMLElement | undefined {
  const link = document.querySelector<HTMLElement>('[data-answers="early"]');
  const box = link?.getBoundingClientRect();
  return link && box && x >= box.left && x <= box.right && y >= box.top && y <= box.bottom ? link : undefined;
}

/**
 * Two things a small hand does that a page does not expect.
 *
 * It taps twice, or again and again, and means one press. Every further tap
 * would press what has just appeared under the finger, or close what the first
 * one opened, so those are let go. Even the shortest part of a doa takes longer
 * to say than this pause, so a companion marking parts never loses one.
 *
 * It taps while a page is still moving in. The browser then shows a picture of
 * it, and the tap lands on nothing. The way home answers even so.
 */
export function welcomeEagerTaps(): void {
  let before: Tap | undefined;

  document.addEventListener(
    "click",
    (event) => {
      // A keyboard or a screen reader presses without a place on the screen.
      if (event.detail === 0) {
        return;
      }
      const tap: Tap = { x: event.clientX, y: event.clientY, time: event.timeStamp };
      if (isEcho(tap, before)) {
        before = tap;
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      const isOnPicture = event.target === document.documentElement;
      const early = isOnPicture ? earlyLinkAt(tap) : undefined;
      // A tap that reached nothing is no press, and trying again has to work.
      if (!isOnPicture || early) {
        before = tap;
      }
      early?.click();
    },
    { capture: true },
  );
}
