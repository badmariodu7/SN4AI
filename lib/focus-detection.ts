/**
 * Focus detection: log when user leaves the tab/window (e.g. switch tab, minimize).
 * PRD 4.5: alert + log. Must be disclosed and consented (RGPD).
 */

export type FocusLogEntry = {
  type: "blur" | "focus";
  at: number;
};

export function createFocusLogger(
  onBlur?: () => void,
  onFocus?: () => void
): { log: FocusLogEntry[]; start: () => void; stop: () => void } {
  const log: FocusLogEntry[] = [];
  let rafId: number | null = null;

  function handleVisibility() {
    if (document.visibilityState === "hidden") {
      log.push({ type: "blur", at: Date.now() });
      onBlur?.();
    } else {
      log.push({ type: "focus", at: Date.now() });
      onFocus?.();
    }
  }

  function handleWindowBlur() {
    log.push({ type: "blur", at: Date.now() });
    onBlur?.();
  }

  function handleWindowFocus() {
    log.push({ type: "focus", at: Date.now() });
    onFocus?.();
  }

  function start() {
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("blur", handleWindowBlur);
    window.addEventListener("focus", handleWindowFocus);
  }

  function stop() {
    document.removeEventListener("visibilitychange", handleVisibility);
    window.removeEventListener("blur", handleWindowBlur);
    window.removeEventListener("focus", handleWindowFocus);
  }

  return { log, start, stop };
}
