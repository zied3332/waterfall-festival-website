import { useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import GoogleReviewCard, { Stars, type GoogleReview } from "./GoogleReviewCard";
import { selectedReviews } from "./googleReviews.data";
import googleLogo from "./google-g.png";
import "./google-reviews.css";

export type GoogleReviews = {
  reviews: readonly GoogleReview[];
  rating?: number;
  count?: number;
  listingUrl?: string;
};

export default function GoogleReviewsSection({ data = selectedReviews }: { data?: GoogleReviews | null }) {
  if (!data?.reviews.length) return null;
  return <ReviewsCarousel {...data} />;
}

function ReviewsCarousel({ reviews, rating, count, listingUrl }: GoogleReviews) {
  const track = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  useLayoutEffect(() => {
    const row = track.current!;
    function update() {
      const start = row.scrollLeft <= 1;
      const end = row.scrollLeft + row.clientWidth >= row.scrollWidth - 1;
      setEdges(old => old.start === start && old.end === end ? old : { start, end });
    }
    const observer = new ResizeObserver(update);
    observer.observe(row);
    row.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      row.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [reviews.length]);

  function move(direction: number) {
    const row = track.current!;
    const [first, second] = row.querySelectorAll<HTMLElement>(".guest-card");
    if (second) row.scrollBy({ left: direction * (second.offsetLeft - first.offsetLeft) });
  }

  return (
    <section className="guest-reviews" aria-labelledby="guest-title" aria-roledescription="carousel">
      <div className="guest-reviews__inner">
        <div className="guest-reviews__heading">
          <div>
            <span>Selected customer reviews</span>
            <h2 id="guest-title">What our <span>guests say</span></h2>
          </div>
          {listingUrl && rating != null && rating >= 1 && rating <= 5 && (
            <a className="guest-reviews__summary" href={listingUrl} target="_blank" rel="noopener noreferrer">
              <span className="guest-reviews__brand">
                <img src={googleLogo} width={22} height={22} alt="" />
                Google Reviews
              </span>
              <strong aria-hidden="true">{rating}</strong>
              <Stars rating={rating} />
              {count != null && Number.isInteger(count) && count > 0 && (
                <span className="guest-reviews__count">
                  {count.toLocaleString("en-US")} {count === 1 ? "review" : "reviews"}
                </span>
              )}
            </a>
          )}
        </div>
        <div className="guest-reviews__track" tabIndex={0} ref={track}
          role="group" aria-label="Guest reviews" onKeyDown={event => {
            if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
              event.preventDefault();
              move(event.key === "ArrowLeft" ? -1 : 1);
            }
          }}>
          {reviews.map(review => <GoogleReviewCard key={review.id} review={review} />)}
        </div>
        <div className="guest-reviews__actions">
          <div>
            <button type="button" disabled={edges.start} aria-label="Previous review" onClick={() => move(-1)}>
              <ArrowLeft size={20} aria-hidden="true" />
            </button>
            <button type="button" disabled={edges.end} aria-label="Next review" onClick={() => move(1)}>
              <ArrowRight size={20} aria-hidden="true" />
            </button>
          </div>
          {listingUrl && (
            <a href={listingUrl} target="_blank" rel="noopener noreferrer">
              READ ALL REVIEWS ON GOOGLE <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
