import { venueListingUrl } from "../../pages/venueContact";
import type { GoogleReviews } from "./GoogleReviewsSection";

// Approved summaries only. Dates have month precision.
export const selectedReviews: GoogleReviews = {
  rating: 4.2,
  listingUrl: venueListingUrl,
  reviews: [
    {
      id: "galyarat-p", author: "GALYARAT P", rating: 5, publishedAt: "2026-07",
      text: "Sound quality and musical variety",
    },
    {
      id: "23hf-o", author: "23HF O", rating: 5, publishedAt: "2026-07",
      text: "Unique bathroom DJ stage",
    },
    {
      id: "tommy-w", author: "Tommy W", rating: 5, publishedAt: "2026-03",
      text: "VIP experience and multiple stages",
    },
    {
      id: "timothy-c", author: "Timothy C", rating: 5, publishedAt: "2026-02",
      text: "Fire shows, lighting and facilities",
    },
    {
      id: "luca-g", author: "Luca G", rating: 5, publishedAt: "2026-02",
      text: "Festival organization",
    },
    {
      id: "altagracia-n", author: "Altagracia N", rating: 5, publishedAt: "2025-11",
      text: "Music, atmosphere and positive energy",
    },
    {
      id: "shay-y", author: "Shay Y", rating: 4, publishedAt: "2025-11",
      text: "Jungle setting and waterfall experience",
    },
    {
      id: "vicky-k", author: "Vicky K", rating: 5, publishedAt: "2025-06",
      text: "Main stage, music and community atmosphere",
    },
  ],
};
