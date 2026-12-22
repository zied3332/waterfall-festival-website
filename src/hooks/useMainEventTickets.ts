import { useEffect, useState } from "react";
import { mainEventTickets, ticketDestinations } from "../components/events/mainEventTickets";
import type { HomepageEventResponse } from "../services/events.service";
import { getHomepageEvent } from "../services/public.service";

const refreshInterval = 60_000;

type Snapshot = {
  selection: ReturnType<typeof mainEventTickets>;
  error: boolean;
};

export function useMainEventTickets(enabled: boolean, ticketsEnabled: boolean, eventsEnabled: boolean) {
  const [snapshot, setSnapshot] = useState<Snapshot>();

  useEffect(() => {
    if (!enabled) return;
    let disposed = false;
    let pending = false;
    let timer: number | undefined;
    let boundary: number | undefined;

    function apply(response: HomepageEventResponse): Snapshot["selection"] {
      window.clearTimeout(boundary);
      const selection = mainEventTickets(response, Date.now());
      setSnapshot({ selection, error: false });

      // A slow refresh must never extend checkout past a known cutoff.
      if (selection && Number.isFinite(selection.nextCheckAt)) {
        boundary = window.setTimeout(() => {
          if (disposed) return;
          const current = apply(response);
          if (selection.mode === "AUTO" && !current) {
            void refresh();
          }
        }, Math.min(2_147_483_647, Math.max(0, selection.nextCheckAt - Date.now())));
      }
      return selection;
    }

    async function refresh() {
      if (disposed || pending || document.hidden) return;
      pending = true;
      window.clearTimeout(timer);
      const requestedAt = Date.now();
      try {
        const response = await getHomepageEvent();
        if (disposed) return;
        const current = apply(response);
        // A request sent just before an AUTO switch can arrive after it.
        // Retry once outside the expired cache window, never poll past data.
        if (!current && response.mode === "AUTO" && mainEventTickets(response, requestedAt)) {
          const replacement = await getHomepageEvent();
          if (!disposed) apply(replacement);
        }
      } catch {
        if (disposed) return;
        window.clearTimeout(boundary);
        setSnapshot({ selection: null, error: true });
      } finally {
        pending = false;
        if (!disposed) timer = window.setTimeout(refresh, refreshInterval);
      }
    }

    void refresh();
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("pageshow", refresh);
    window.addEventListener("online", refresh);
    return () => {
      disposed = true;
      window.clearTimeout(timer);
      window.clearTimeout(boundary);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("pageshow", refresh);
      window.removeEventListener("online", refresh);
    };
  }, [enabled]);

  const selection = snapshot?.selection ?? null;
  return {
    selection,
    loading: snapshot === undefined,
    error: snapshot?.error ?? false,
    ...ticketDestinations(selection, ticketsEnabled, eventsEnabled),
  };
}

export type MainEventTickets = ReturnType<typeof useMainEventTickets>;
