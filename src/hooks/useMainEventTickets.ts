import { useEffect, useState } from "react";
import { mainEventTickets } from "../components/events/mainEventTickets";
import { getHomepageEvent } from "../services/public.service";

const refreshInterval = 60_000;

export function useMainEventTickets(enabled: boolean) {
  const [selection, setSelection] = useState<ReturnType<typeof mainEventTickets>>();

  useEffect(() => {
    if (!enabled) return;
    let disposed = false;
    let pending = false;
    let timer: number | undefined;
    let expiresAt = Infinity;

    async function refresh() {
      if (disposed) return;
      if (Date.now() >= expiresAt) {
        setSelection(null);
        expiresAt = Infinity;
      }
      if (pending || document.hidden) return;
      pending = true;
      window.clearTimeout(timer);
      // Keep the old cutoff enforced even if a background refresh stalls.
      if (expiresAt - Date.now() <= refreshInterval) {
        timer = window.setTimeout(refresh, expiresAt - Date.now());
      }
      try {
        const response = await getHomepageEvent();
        if (disposed) return;
        const next = mainEventTickets(response, Date.now());
        expiresAt = next?.expiresAt ?? Infinity;
        setSelection(next);
      } catch {
        if (disposed) return;
        expiresAt = Infinity;
        setSelection(null);
      } finally {
        pending = false;
        if (!disposed) {
          window.clearTimeout(timer);
          timer = window.setTimeout(refresh, Math.min(refreshInterval, expiresAt - Date.now()));
        }
      }
    }

    void refresh();
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("pageshow", refresh);
    window.addEventListener("online", refresh);
    return () => {
      disposed = true;
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("pageshow", refresh);
      window.removeEventListener("online", refresh);
    };
  }, [enabled]);

  return selection;
}
