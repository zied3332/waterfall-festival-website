import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { MainEventTickets } from "../../hooks/useMainEventTickets";

type Props = {
  mainEvent: MainEventTickets;
  settingsLoading: boolean;
};

export default function TicketRedirect({ mainEvent, settingsLoading }: Props) {
  const { checkout, fallback, loading } = mainEvent;
  const waiting = loading || settingsLoading;
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    // Once a visitor sees the fallback, later polling must not take them away.
    if (unavailable) return;
    const timeout = window.setTimeout(() => setUnavailable(true), 10_000);
    const redirect = waiting ? undefined : window.setTimeout(() => {
      if (checkout) window.location.replace(checkout);
      else setUnavailable(true);
    }, 0);
    return () => {
      window.clearTimeout(timeout);
      window.clearTimeout(redirect);
    };
  }, [checkout, waiting, unavailable]);

  return (
    <section className="route-status" role="status">
      {unavailable ? (
        <>
          <h1>Ticket checkout is currently unavailable</h1>
          <Link to={fallback}>{fallback === "/events" ? "Browse events" : "Contact us"}</Link>
        </>
      ) : "Checking ticket availability..."}
    </section>
  );
}
