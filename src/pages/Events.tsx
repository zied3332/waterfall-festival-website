import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import {
  CalendarDays,
  RotateCcw,
} from "lucide-react";

import { groupUpcomingEvents, type EventMonth } from "../components/events/eventMonths";
import EventListingCard from "../components/events/EventListingCard";
import EventDetailsModal from "../components/events/EventDetailsModal";

import { getPublicEvents } from "../services/public.service";
import type { Event } from "../types/event";

import "./style/compact-hero.css";
import "./style/events.css";

const EVENT_SKELETON_COUNT = 3;

function Events() {
  const [months, setMonths] = useState<EventMonth[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const filters = useRef<HTMLDivElement>(null);
  const visibleMonths = selectedMonth ? months.filter(month => month.title === selectedMonth) : months;
  const count = visibleMonths.reduce((total, month) => total + month.events.length, 0);

  const [selectedEvent, setSelectedEvent] =
    useState<Event | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const loadEvents = useCallback(() => {
    return getPublicEvents()
      .then((data) => {
        const groups = groupUpcomingEvents(data);
        setMonths(groups);
        setSelectedMonth(current => groups.some(month => month.title === current) ? current : null);
      })
      .catch(() => setError("Could not load events."))
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  useLayoutEffect(() => {
    const row = filters.current;
    if (!row) return;

    const revealSelected = () => {
      const active = row.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
      if (!active) return;
      const left = active.offsetLeft;
      const right = left + active.offsetWidth;
      if (left < row.scrollLeft) row.scrollTo({ left });
      else if (right > row.scrollLeft + row.clientWidth) row.scrollTo({ left: right - row.clientWidth });
    };

    revealSelected();
    const observer = new ResizeObserver(revealSelected);
    observer.observe(row);
    return () => observer.disconnect();
  }, [selectedMonth, months, isLoading]);

  function handleOpenEvent(
    event: Event,
  ): void {
    setSelectedEvent(event);
  }

  function handleCloseEvent(): void {
    setSelectedEvent(null);
  }

  return (
    <>
      <div className="events-page">
        <section className="compact-hero">
          <div className="compact-hero-content">
            <p className="compact-hero-label">
              Events
            </p>

            <h1 className="compact-hero-title">
              Upcoming Events
            </h1>

            <p className="compact-hero-description">
              Discover upcoming parties, special
              nights, and Waterfall Festival
              experiences in Koh Phangan.
            </p>
          </div>
        </section>

        <section className="events-content">
          <div className="events-container">
            {(isLoading || (!error && months.length > 0)) && (
              <div className="events-section-header">
                <div>
                  <p className="events-section-label">
                    Festival calendar
                  </p>

                  <h2 className="events-section-title">
                    Upcoming experiences
                  </h2>
                </div>

                <div className="events-count" role="status" aria-atomic="true">
                  <CalendarDays
                    size={18}
                    aria-hidden="true"
                  />

                  <span>
                    {isLoading
                      ? "Loading events"
                      : `${count} ${count === 1 ? "event" : "events"} available`}
                  </span>
                </div>
              </div>
            )}

            {!isLoading && !error && months.length > 0 && (
              <div className="events-month-filters" role="group" aria-label="Filter events by month" ref={filters}>
                <button type="button" aria-pressed={selectedMonth === null} onClick={() => setSelectedMonth(null)}>
                  All
                </button>
                {months.map(month => (
                  <button
                    key={month.title}
                    type="button"
                    aria-label={month.title}
                    aria-pressed={selectedMonth === month.title}
                    onClick={() => setSelectedMonth(month.title)}
                  >
                    {month.label}
                  </button>
                ))}
              </div>
            )}

            {isLoading && (
              <div
                className="events-grid events-grid--loading"
                aria-label="Loading events"
              >
                {Array.from({
                  length: EVENT_SKELETON_COUNT,
                }).map((_, index) => (
                  <div
                    className="event-skeleton"
                    key={index}
                    aria-hidden="true"
                  >
                    <div className="event-skeleton__image" />
                    <div className="event-skeleton__content">
                      <div className="event-skeleton__line event-skeleton__line--small" />
                      <div className="event-skeleton__line event-skeleton__line--title" />
                      <div className="event-skeleton__line event-skeleton__line--short" />
                      <div className="event-skeleton__line event-skeleton__line--action" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!isLoading && error && (
              <div className="events-page-message events-page-message--error">
                <div>
                  <h2>
                    We couldn’t load the events
                  </h2>

                  <p>
                    Something went wrong while
                    fetching the latest festival
                    dates. Please try again.
                  </p>
                </div>

                <button
                  className="events-retry-button"
                  type="button"
                  onClick={() => {
                    setIsLoading(true);
                    setError(null);
                    void loadEvents();
                  }}
                >
                  <RotateCcw
                    size={17}
                    aria-hidden="true"
                  />

                  Try Again
                </button>
              </div>
            )}

            {!isLoading &&
              !error &&
              months.length === 0 && (
                <div className="events-page-message">
                  <span
                    className="events-message-icon"
                    aria-hidden="true"
                  >
                    <CalendarDays size={25} />
                  </span>

                  <div>
                    <h2>
                      No upcoming events yet
                    </h2>

                    <p>
                      New festival dates will
                      appear here as soon as they
                      are announced.
                    </p>
                  </div>
                </div>
              )}

            {!isLoading && !error && visibleMonths.map((month, groupIndex) => (
              <section key={month.title} className="events-month">
                <h3 className="events-month__title">{month.title}</h3>
                <div className="events-grid">
                  {month.events.map((event, index) => (
                    <EventListingCard
                      key={event.id}
                      event={event}
                      lazy={groupIndex !== 0 || index !== 0}
                      onOpen={handleOpenEvent}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </section>
      </div>

      <EventDetailsModal
        event={selectedEvent}
        isOpen={selectedEvent !== null}
        onClose={handleCloseEvent}
      />
    </>
  );
}

export default Events;