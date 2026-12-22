import { Link } from "react-router-dom";
import { eventPurchaseUrl } from "./mainEventTickets";
import {
  CalendarDays,
  MapPin,
} from "lucide-react";

import EventPoster from "./EventPoster";
import { formatEventDate } from "./eventDates";

import type {
  Event,
} from "../../types/event";

import "./Events.css";

type EventCardProps = {
  event: Event;
  onOpen?: (event: Event) => void;
};

function getEventBadge(
  date: string,
): string {
  const parsedDate =
    new Date(date);

  if (
    Number.isNaN(
      parsedDate.getTime(),
    )
  ) {
    return "Coming soon";
  }

  return parsedDate.getTime() >=
    Date.now()
    ? "Upcoming"
    : "Past event";
}

function EventCard({
  event,
  onOpen,
}: EventCardProps) {
  const location =
    event.location?.trim() ||
    "Koh Phangan, Thailand";

  const ticketUrl = eventPurchaseUrl(event);

  const cardContent = (
    <div className="event-card">
      <div className="event-card__poster-wrapper">
        <EventPoster
          event={event}
          lazy
          className="event-card__poster"
          fallback={
            <div className="event-card__poster-placeholder">
              <span>Event poster coming soon</span>
            </div>
          }
        />

        <div
          className="event-card__poster-shade"
          aria-hidden="true"
        />

        <div className="event-card__top">
          <span className="event-card__badge">
            {getEventBadge(
              event.date,
            )}
          </span>

          <span className="event-card__view-label">
            {onOpen
              ? "View event"
              : ticketUrl
                ? "Get tickets"
                : "View event"}
          </span>
        </div>

        <div className="event-card__summary">
          <p className="event-card__festival">
            Waterfall Festival
          </p>

          <h2 className="event-card__title">
            {event.title}
          </h2>

          <div className="event-card__metadata">
            <span>
              <CalendarDays
                size={15}
                aria-hidden="true"
              />

              {formatEventDate(event.date, true)}
            </span>

            <span>
              <MapPin
                size={15}
                aria-hidden="true"
              />

              {location}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  /**
   * When an onOpen handler is provided,
   * the whole event card behaves like a button.
   */
  if (onOpen) {
    return (
      <button
        type="button"
        className="event-card__link"
        onClick={() =>
          onOpen(event)
        }
        aria-label={`View ${event.title}`}
      >
        {cardContent}
      </button>
    );
  }

  /**
   * If the event has an external ticket URL,
   * open the ticket provider in a new tab.
   */
  if (ticketUrl) {
    return (
      <a
        href={ticketUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="event-card__link"
        aria-label={`Buy tickets for ${event.title}`}
      >
        {cardContent}
      </a>
    );
  }

  /**
   * Event without ticket URL.
   */
  return (
    <Link className="event-card__link" to={`/events/${event.slug}`} aria-label={`View ${event.title}`}>
      {cardContent}
    </Link>
  );
}

export default EventCard;