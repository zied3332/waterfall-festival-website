import type { MainEventTickets } from "../hooks/useMainEventTickets";
import { useLayoutEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatEventDate, formatEventWeekday } from "../components/events/eventDates";

type Props = {
  links: { label: string; to: string; external?: boolean }[];
  mainEvent: MainEventTickets;
};

function TicketBar({ mainEvent }: Omit<Props, "links">) {
  const { selection, loading, ticketsUrl } = mainEvent;
  const eventDate = selection?.date;
  const label = selection?.started ? "Main event" : "Next event";
  return (
    <aside className="ticket-bar" aria-label={label}>
      <div className="ticket-bar__date" aria-live="polite" aria-atomic="true">
        <span>{label}</span>
        {eventDate ? (
          <time dateTime={eventDate}>
            <strong>{formatEventWeekday(eventDate)}</strong>
            {formatEventDate(eventDate, true)}
          </time>
        ) : (
          <strong>{loading ? "Checking date..." : "Date to be announced"}</strong>
        )}
      </div>
      <a className="ticket-bar__action" href={ticketsUrl}>
        TICKETS
      </a>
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
          {links.map(({ to, label, external }) => external ? (
            <a key={label} href={to}>{label}</a>
          ) : (
            <NavLink key={label} to={to} end={to === "/"}>{label}</NavLink>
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
