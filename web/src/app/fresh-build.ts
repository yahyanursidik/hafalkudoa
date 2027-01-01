const key = "hafalku.muat-ulang";

/**
 * A page left open during an update asks for files the update has replaced.
 * Loading it again brings the new ones. When that does not help either, the
 * page says so instead of trying forever.
 */
export function reloadAfterUpdate(): void {
  window.addEventListener("vite:preloadError", () => {
    try {
      const triedAt = Number(sessionStorage.getItem(key) ?? 0);
      if (Date.now() - triedAt < 60_000) {
        return;
      }
      sessionStorage.setItem(key, `${Date.now()}`);
    } catch {
      // Without storage there is no way to know whether this was tried before.
      return;
    }
    window.location.reload();
  });
}
