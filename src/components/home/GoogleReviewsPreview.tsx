import { googleMapsUrl } from "../../pages/venueContact";
import GoogleReviewsSection, { type GoogleReviews } from "./GoogleReviewsSection";

// Synthetic UI inputs only. The test link exercises the existing venue search.
const sample: GoogleReviews = {
  rating: 3.5,
  count: 5,
  listingUrl: googleMapsUrl,
  reviews: [
    "This sample checks how a short paragraph fits beside a longer entry.",
    "This longer sample tests the reading controls. Expand the card to check that the complete text stays readable on narrow screens. The next sentence should be visible only after expansion on most phones. Collapse the text to return to the original card size.",
    "This sample checks the initials fallback when a profile picture fails to load.",
    "A single line of sample text.",
    "The last sample checks the end of the carousel and the previous button.",
  ].map((text, index) => ({
    id: String(index),
    author: "Example " + (index + 1),
    publishedAt: "2025-01-0" + (index + 1),
    rating: [4, 3, 5, 2, 4][index],
    avatarUrl: index === 2 ? "data:image/png;base64,AAAA" : undefined,
    text,
  })),
};

export default function GoogleReviewsPreview() {
  const variant = new URLSearchParams(location.search).get("previewReviews");
  if (variant === "empty") return <GoogleReviewsSection data={{ reviews: [] }} />;
  if (variant === "missing") return <GoogleReviewsSection data={null} />;
  return (
    <>
      <p style={{ background: "#291c42", color: "white", padding: 8, textAlign: "center" }}>
        Development preview only - sample ratings and text. Link opens venue search.
      </p>
      <GoogleReviewsSection data={variant === "cards" ? { reviews: sample.reviews } : sample} />
    </>
  );
}
