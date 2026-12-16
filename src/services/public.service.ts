import { api, getApiMediaUrl } from "./api.service";
import type { Event } from "../types/event";
import type { GalleryImage } from "../types/gallery";
import type { ExperiencePage } from "../types/experience";
import type { PublicWebsiteSettings } from "../types/settings";
import type { Faq } from "../types/faq";
import type { HomepageEventResponse } from "./events.service";
import type { CreateContactMessageDto, CreateContactMessageResponse } from "./contact.service";
import type { TicketPreview, TicketListResponse, PublicTicketQueryParams, TicketQueryParams } from "./ticket.service";

// Keep public handlers independent of the admin implementations in each service.
const PUBLIC_EVENTS_ENDPOINT = "/events";
export function getPublicEvents(): Promise<
  Event[]
> {
  return api.get<Event[]>(
    PUBLIC_EVENTS_ENDPOINT,
  );
}

export function getPublicEventBySlug(
  slug: string,
): Promise<Event> {
  return api.get<Event>(
    `${PUBLIC_EVENTS_ENDPOINT}/${slug}`,
  );
}

/*
 * ============================================================
 * PUBLIC HOMEPAGE EVENT
 * ============================================================
 *
 * This is the single source of truth for:
 *
 * - Homepage
 * - Homepage popup
 * - Navbar Get Tickets button
 * - Other main-event CTAs
 *
 * The backend decides whether AUTO or MANUAL
 * mode is currently active.
 * ============================================================
 */

export function getHomepageEvent(): Promise<
  HomepageEventResponse
> {
  return api.get<HomepageEventResponse>(
    `${PUBLIC_EVENTS_ENDPOINT}/homepage`,
  );
}

export function normalizeGalleryItem(item: GalleryImage): GalleryImage {
  return {
    ...item,
    imageUrl: getApiMediaUrl(item.imageUrl) ?? "",
    thumbnailUrl: getApiMediaUrl(item.thumbnailUrl),
  };
}

export function normalizeGalleryItems(items: GalleryImage[]): GalleryImage[] {
  return items.map(normalizeGalleryItem);
}

export function getGallery(): Promise<
  GalleryImage[]
> {
  return api.get<GalleryImage[]>(
    "/gallery",
  ).then(normalizeGalleryItems);
}

export function getGalleryImages(): Promise<
  GalleryImage[]
> {
  return api.get<GalleryImage[]>(
    "/gallery/images",
  ).then(normalizeGalleryItems);
}

export function getGalleryVideos(): Promise<
  GalleryImage[]
> {
  return api.get<GalleryImage[]>(
    "/gallery/videos",
  ).then(normalizeGalleryItems);
}

export function getHomepageVideos(): Promise<
  GalleryImage[]
> {
  return api.get<GalleryImage[]>(
    "/gallery/homepage-videos",
  ).then(normalizeGalleryItems);
}

export function getPublicSettings(): Promise<PublicWebsiteSettings> {
  return api.get<PublicWebsiteSettings>(
    "/settings/public",
  );
}

export function getExperiencePage() {
  return api.get<ExperiencePage>("/experience");
}

export function sendContactMessage(
  data: CreateContactMessageDto,
) {
  return api.post<CreateContactMessageResponse>(
    "/contact",
    data,
  );
}

function buildTicketQueryString(
  params: TicketQueryParams,
): string {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (
      value !== undefined &&
      value !== null &&
      value !== ""
    ) {
      searchParams.set(key, String(value));
    }
  });

  return searchParams.toString();
}

/*
|--------------------------------------------------------------------------
| Public
|--------------------------------------------------------------------------
*/

export function getTickets(
  params: TicketQueryParams = {},
) {
  const queryString = buildTicketQueryString(params);

  const url = queryString
    ? `/tickets?${queryString}`
    : "/tickets";

  return api.get<TicketListResponse>(url);
}

export function getPublicTickets(
  params: PublicTicketQueryParams = {},
) {
  return getTickets({
    status: "AVAILABLE",
    page: 1,
    limit: 100,
    sortBy: "sortOrder",
    sortDirection: "asc",
    ...params,
  });
}

export function getTicketById(id: number) {
  return api.get<TicketPreview>(`/tickets/${id}`);
}

const PUBLIC_FAQ_ENDPOINT = "/faq";
export const publicFaq = {
  getPublished() {
    return api.get<Faq[]>(PUBLIC_FAQ_ENDPOINT);
  },

  getPublishedById(id: number) {
    return api.get<Faq>(
      `${PUBLIC_FAQ_ENDPOINT}/${id}`,
    );
  },
};
