/**
 * Like setInterval, but only runs while the tab is visible. When a hidden tab comes
 * back, it runs once straight away if a refresh is due. Each hidden tab used to keep
 * querying the database; now it waits until someone looks at it again.
 *
 * The caller does the first load itself. Returns a stop function for useEffect cleanup.
 */
export function startVisiblePolling(task, intervalMs) {
  if (typeof window === "undefined" || typeof document === "undefined") return () => {};

  let lastRun = Date.now();
  const isVisible = () => document.visibilityState !== "hidden";
  const run = () => {
    lastRun = Date.now();
    task();
  };

  const timer = window.setInterval(() => {
    if (isVisible()) run();
  }, intervalMs);

  const onVisibilityChange = () => {
    if (isVisible() && Date.now() - lastRun >= intervalMs) run();
  };
  document.addEventListener("visibilitychange", onVisibilityChange);

  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", onVisibilityChange);
  };
}
