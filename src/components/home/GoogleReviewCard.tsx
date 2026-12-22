import { useId, useLayoutEffect, useRef, useState } from "react";
import { Star } from "lucide-react";

export type GoogleReview = {
  id: string;
  author: string;
  authorUrl?: string;
  avatarUrl?: string;
  rating: number;
  publishedAt: string;
  text: string;
  reviewUrl?: string;
};

export function Stars({ rating }: { rating: number }) {
  return (
    <span className="guest-stars" role="img" aria-label={rating + " out of 5 stars"}>
      {[0, 1, 2, 3, 4].map(index => (
        <span key={index} aria-hidden="true">
          <Star />
          <span style={{ width: Math.min(1, Math.max(0, rating - index)) * 100 + "%" }}>
            <Star fill="currentColor" />
          </span>
        </span>
      ))}
    </span>
  );
}

const publicationDate = new Intl.DateTimeFormat("en-US", {
  month: "long", year: "numeric", timeZone: "Asia/Bangkok",
});

export default function GoogleReviewCard({ review }: { review: GoogleReview }) {
  const [failedAvatar, setFailedAvatar] = useState<string>();
  const [expanded, setExpanded] = useState(false);
  const [overflow, setOverflow] = useState(false);
  const paragraph = useRef<HTMLParagraphElement>(null);
  const id = useId();
  const date = Date.parse(review.publishedAt);
  const initials = review.author.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("");

  useLayoutEffect(() => {
    const text = paragraph.current;
    if (!text || expanded) return;
    const measure = () => setOverflow(text.scrollHeight > text.clientHeight + 1);
    const resize = new ResizeObserver(measure);
    resize.observe(text);
    measure();
    return () => resize.disconnect();
  }, [expanded, review.text]);

  return (
    <article className="guest-card">
      <header>
        <span className="guest-card__avatar" aria-hidden="true">
          {review.avatarUrl && failedAvatar !== review.avatarUrl ? (
            <img src={review.avatarUrl} width={44} height={44} loading="lazy" alt=""
              onError={() => setFailedAvatar(review.avatarUrl)} />
          ) : initials}
        </span>
        <div>
          <strong>{review.authorUrl
            ? <a href={review.authorUrl} target="_blank" rel="noopener noreferrer">{review.author}</a>
            : review.author}</strong>
          {Number.isFinite(date) && <time dateTime={review.publishedAt}>{publicationDate.format(date)}</time>}
        </div>
      </header>
      <Stars rating={review.rating} />
      <p ref={paragraph} id={id} className={expanded ? undefined : "guest-card__excerpt"} dir="auto">
        <strong>Review summary</strong> {review.text}
      </p>
      {overflow && (
        <button type="button" aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(!expanded)}>
          {expanded ? "Read less" : "Read more"}
        </button>
      )}
      <footer>
        {review.reviewUrl
          ? <a href={review.reviewUrl} target="_blank" rel="noopener noreferrer">View on Google Maps</a>
          : "Google Maps"}
      </footer>
    </article>
  );
}
