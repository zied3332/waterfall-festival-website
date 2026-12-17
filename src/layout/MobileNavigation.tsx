import { useLayoutEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ChevronLeft, ChevronRight, Ticket } from "lucide-react";
import type { Event as FestivalEvent } from "../types/event";
import { formatEventDate, formatEventWeekday } from "../components/events/eventDates";

type Props = {
  links: { label: string; to: string }[];
  upcoming?: FestivalEvent | null;
  ticketsEnabled: boolean;
  eventsEnabled: boolean;
};

function purchaseLink(value?: string | null) {
  if (!value) return;
  try {
    const url = new URL(value);
    if (["https:", "http:"].includes(url.protocol) && !url.username && !url.password) {
      return url.href;
    }
  } catch {
    // A malformed provider URL must not send visitors to another event.
  }
}

function TicketBar({ upcoming, ticketsEnabled, eventsEnabled }: Omit<Props, "links">) {
  const soldOut = upcoming?.remainingTickets != null && upcoming.remainingTickets <= 0;
  const purchase = ticketsEnabled && upcoming && !soldOut
    ? purchaseLink(upcoming.ticketPurchaseUrl) : undefined;
  const fallback = eventsEnabled ? "/events" : ticketsEnabled ? "/tickets" : "/";
  const loading = upcoming === undefined;

  return (
    <aside className="ticket-bar" aria-label="Next festival event">
      <div className="ticket-bar__date" aria-live="polite" aria-atomic="true">
        <span>Next event</span>
        {upcoming ? (
          <time dateTime={upcoming.date}>
            <strong>{formatEventWeekday(upcoming.date)}</strong>
            {formatEventDate(upcoming.date, true)}
          </time>
        ) : (
          <strong>{loading ? "Checking date..." : "Date to be announced"}</strong>
        )}
      </div>
      {purchase ? (
        <a className="ticket-bar__action" href={purchase}>
          <Ticket size={18} aria-hidden="true" /> Tickets
        </a>
      ) : (
        <Link className="ticket-bar__action" to={fallback}>
          {eventsEnabled ? "Events" : ticketsEnabled ? "Tickets" : "Home"}
        </Link>
      )}
    </aside>
  );
}

export default function MobileNavigation({ links, ...bar }: Props) {
  const { pathname } = useLocation();
  const track = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  const destinations = links.map(link => link.to).join(" ");

  useLayoutEffect(() => {
    const row = track.current!;
    function update() {
      const start = row.scrollLeft <= 1;
      const end = row.scrollLeft + row.clientWidth >= row.scrollWidth - 1;
      setEdges(old => old.start === start && old.end === end ? old : { start, end });
    }
    function reveal() {
      const active = row.querySelector<HTMLElement>('[aria-current="page"]');
      if (active && row.clientWidth) {
        const left = active.offsetLeft - (row.clientWidth - active.offsetWidth) / 2;
        row.scrollTo({ left, behavior: "instant" });
      }
      update();
    }
    reveal();
    const resize = new ResizeObserver(reveal);
    resize.observe(row);
    row.addEventListener("scroll", update, { passive: true });
    return () => {
      resize.disconnect();
      row.removeEventListener("scroll", update);
    };
  }, [pathname, destinations]);

  function move(direction: number) {
    const row = track.current!;
    row.scrollBy({ left: direction * row.clientWidth * 0.75 });
  }

  return (
    <>
      <nav className="mobile-nav" aria-label="Mobile navigation">
        <button type="button" aria-label="Scroll navigation left" disabled={edges.start} onClick={() => move(-1)}>
          <ChevronLeft size={19} aria-hidden="true" />
        </button>
        <div className="mobile-nav__links" ref={track}>
          {links.map(({ to, label }) => (
            <NavLink key={to} to={to} end={to === "/"}>{label}</NavLink>
          ))}
        </div>
        <button type="button" aria-label="Scroll navigation right" disabled={edges.end} onClick={() => move(1)}>
          <ChevronRight size={19} aria-hidden="true" />
        </button>
      </nav>
      <TicketBar {...bar} />
    </>
  );
}
