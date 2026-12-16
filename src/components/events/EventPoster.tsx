import { useState, type ReactNode } from "react";
import { getApiMediaUrl } from "../../services/api.service";
import type { Event } from "../../types/event";

const LOCAL_EVENT_POSTERS: Record<
  string,
  string
> = {
  "waterfall-festival-september-16-2026":
    "/images/events/waterfall-september-16-2026.png",

  "september-24th-2026-waterfall-festival-2-days-before-full-moon-party":
    "/images/events/waterfall-september-24-2026.png",

  "september-28th-2026-waterfall-festival-2-days-after-full-moon-party":
    "/images/events/waterfall-september-28-2026.png",
};

type EventPosterProps = {
  event: Event;
  className: string;
  fallback: ReactNode;
  decorative?: boolean;
  lazy?: boolean;
};

export default function EventPoster({
  event, className, fallback, decorative = false, lazy = false,
}: EventPosterProps) {
  const src = LOCAL_EVENT_POSTERS[event.slug] ?? getApiMediaUrl(event.heroImageUrl);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  if (!src || src === failedUrl) return fallback;

  return (
    <img
      className={className}
      src={src}
      alt={decorative ? "" : `${event.title} event poster`}
      loading={lazy ? "lazy" : "eager"}
      onError={() => setFailedUrl(src)}
    />
  );
}
