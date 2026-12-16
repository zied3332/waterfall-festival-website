import { ArrowUpRight, CalendarDays, MapPin } from "lucide-react";
import type { Event } from "../../types/event";
import EventPoster from "./EventPoster";
import { formatEventDate } from "./eventDates";
import "./EventListingCard.css";

type Props = {
  event: Event;
  lazy: boolean;
  onOpen: (event: Event) => void;
};

export default function EventListingCard({ event, lazy, onOpen }: Props) {
  return (
    <article className="event-listing">
      <div className="event-listing__media">
        <EventPoster
          event={event}
          lazy={lazy}
          className="event-listing__poster"
          fallback={<span>Event poster coming soon</span>}
        />
      </div>
      <div className="event-listing__body">
        <time dateTime={event.date}>
          <CalendarDays size={16} aria-hidden="true" />
          {formatEventDate(event.date)}
        </time>
        <h3>{event.title}</h3>
        <p>
          <MapPin size={16} aria-hidden="true" />
          {event.location?.trim() || "Koh Phangan, Thailand"}
        </p>
        <button
          type="button"
          aria-haspopup="dialog"
          aria-label={`View Event: ${event.title}`}
          onClick={() => onOpen(event)}
        >
          View Event
          <ArrowUpRight size={18} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
