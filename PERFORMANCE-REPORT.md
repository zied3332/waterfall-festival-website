# Update 08 | Frontend performance

The public entry now loads navigation, session handling, shared public services and routing. Route components and their styles load on demand. Mobile visitors download less code and avoid three below-fold API calls on entry. More individual files are requested. Preserving published media paths keeps the deployment nearly the same size.

## Controlled measurements

Decimal KB. Node gzip of individual emitted files, summed where applicable. Deployment includes all files copied to dist. The original entry had one JS and one CSS file.

| Metric | Before | After | Change |
|---|---:|---:|---|
| Deployment bytes | 44,388,872 | 44,390,215 | +1,343 |
| HTML entry JS | 724.56 | 277.88 | -61.6% |
| HTML entry CSS | 444.50 | 47.23 | -89.4% |
| Gzip entry JS | 193.39 | 87.59 | -54.7% |
| Gzip entry CSS | 68.63 | 10.49 | -84.7% |
| Home JS including nearby carousel | 724.56 | 388.28 | -46.4% |
| Home CSS including nearby carousel | 444.50 | 81.54 | -81.7% |
| Home resources | 15 | 18 | +3 |
| Home API reads | 8 | 4 | -4 |
| Redundant homepage event reads | 1 | 0 | -1 |
| Map image | 3,325.29 | 485.22 | -85.4% |
| Home shift sum | 0.321 | 0.005 | -98% |
| Calendar shift sum | 0.598 | 0.012 | -98% |

Home plus shared icons and entry is 300.20 KB JS. At 390 x 844 the carousel is near enough to fetch immediately, taking the measured total over the 350 KB target. Keeping Swiper available there preserves the existing controls. Its code stays off other routes. Gzip totals with the carousel are 122.12 KB JS and 17.77 KB CSS.

At 390 x 844, 3x CPU slowdown, 70 ms latency and 500/200 KB/s download/upload, Home cold LCP went from 2832 to 2228 ms (-21%). Reported resource transfer went from 1,700,949 to 1,025,488 bytes (-40%). Warm LCP went from 328 to 540 ms (+212 ms), with 14 to 17 entries and zero reported transfer in both cached runs. Deferred imports add work on cache hits. The local server allowed five minutes of caching. Cross-origin sizes can be hidden. The summary uses throttled Home shifts. The unthrottled run below varied between 0 and 0.005.

The report itself added 27 bytes of generated CSS after browser sampling. Bundle figures include this change. Measurements used local production builds, headless Edge, the same intercepted anonymous fixtures and blocked external traffic. Three future events, one failed poster, one gallery image and an empty reel feed were used for comparisons. Cold 390 px entries below exclude HTML and count Resource Timing entries, including failed requests. LCP is the last observed candidate in a short sampling window. Shifts sum entries without recent input. Single samples are sensitive to scheduling. These are neither field Core Web Vitals nor Lighthouse results. No INP estimate.

| Route | Resources before/after | Fetches before/after | LCP ms before/after | Shift before/after |
|---|---|---|---|---|
| / | 15/18 | 8/4 | 368/360 | .321/.000 |
| /events | 9/13 | 3/3 | 248/212 | .000/.000 |
| /events/festival-1 | 9/12 | 3/3 | 204/172 | .000/.000 |
| /tickets | 7/9 | 3/3 | 156/96 | .039/.039 |
| /venue | 7/10 | 2/2 | 164/420 | .000/.000 |
| /experience | 9/12 | 2/2 | 112/180 | .000/.000 |
| /gallery | 8/13 | 3/3 | 132/152 | .143/.000 |
| /calendar | 8/12 | 3/3 | 128/148 | .598/.012 |
| /birthday-free-entry | 8/9 | 3/2 | 160/180 | .000/.000 |
| /faq | 7/9 | 3/3 | 132/196 | .082/.082 |
| /contact | 6/9 | 2/2 | 128/120 | .000/.000 |
| /privacy | 6/5 | 2/2 | 176/128 | .000/.000 |

Home previously requested both logos, the favicon and two poster paths. The mobile sample now requests the footer logo, favicon, a 720 px empty-feed image and two poster paths. Both empty-feed runs requested zero videos. Events and Calendar exercised both poster paths, details and Gallery the valid one, Birthday the failed one. Experience selected three 720 px images. Venue requested only the preview for the map.

## Architecture and request lifetimes

React.lazy and Suspense split public pages, admin layout and admin pages. The public 404 and existing guard stay available. A full viewport loading state keeps the footer out of the first paint. A failed import offers document reload for refreshed asset URLs and a Home link. Below-fold Home components load near the viewport and keep their anchor targets. A shared icon group limits tiny requests. Public code imports public handlers directly. Admin service files keep compatible exports. The final entry contains admin route and guard strings. Inspection found no admin event/settings handlers there. No public entry requested admin page, layout, dashboard, admin service JS or admin CSS.

The four compact hero imports compile to one shared definition. Page CSS follows its lazy import. Global styles and runtime selectors remain intact. Removed obsolete reel heading rules after checking the markup. Calendar date grouping and Gallery filtering already use memoization. The reel track shares one observer with visibility and preference listener cleanup. No blanket memoization or dependency changes. Swiper is the main optional Home cost. No direct framer-motion or Geist imports found in src, and no font files emitted. Package removal would require checking tooling and other consumers.

Anonymous concurrent GETs share one pending promise per allowlisted endpoint for events, homepage event, public settings, gallery, homepage videos, experience and FAQ. Settling clears the pending entry even after errors. Only a successful homepage envelope is reused for up to three seconds, bounded by switchAt. Same-key anonymous loads cannot race each other in that interval. Token-bearing requests bypass sharing. No persistent cache, ticket rule changes or backend transformations.

## Assets

| Source | Bytes | Classification and delivery |
|---|---:|---|
| public/videos/reels/waterfall-reel-{1,2,3}.mp4 | 13802047 / 10291196 / 9042794 | Uncertain. Copied unchanged. No direct source or CSS references found. API and outside links possible. |
| src/pages/style/festival-map.png | 3325291 | Active. Emitted as the original link and error fallback. |
| src/pages/style/festival-map-preview.webp | 485222 | Active. Initial image at the same 1536 x 1024 geometry. |
| public/images/gallery/waterfall-gallery-{1..10}.jpg | 599659 / 326574 / 330350 / 549594 / 116340 / 354555 / 317841 / 259641 / 259582 / 269696 | Copied. Numbers 1, 2, 3, 4 and 6 duplicate the source originals below. Public URLs retained for possible dynamic or external use. |
| assets/gallery-{1..5}.jpg | 599659 / 326574 / 330350 / 549594 / 354555 | Duplicate originals retained in source. Replaced their bundled copies with responsive variants. |
| assets/gallery-{1..5}-720.webp | 104394 / 61722 / 71858 / 76676 / 68740 | Active local Experience fallbacks. First also used by the empty reel background in CSS. |
| assets/gallery-{1..5}-1440.webp | 369444 / 182068 / 199534 / 313140 / 210428 | Active larger responsive candidates. |
| public/images/events/waterfall-september-{16,24,28}-2026.png | 190999 / 245259 / 242344 | Required poster fallbacks. Copied for matching media paths. |
| src/layout/logo.png and public/waterfall-favicon.png | 82702 each | Identical bytes, separate navbar fallback and public document icon. Both emitted. |
| src/layout/logo2.png and src/admin/back_logo.png | 173732 / 180764 | Footer fallback and admin artwork emitted. |
| public/favicon.svg and public/icons.svg | 9522 / 5031 | Uncertain external consumers. Copied. |

No source media or public URLs deleted. Fixture testing cannot establish production API references or third-party usage. Confirm media records and access logs before retiring paths. Server-side responsive variants, reel posters and streaming would need separate backend/media approval. Existing remote URLs pass through unchanged.

## Verification and limits

- Direct loads at 390 px and viewport checks at 320, 768, 1024, 1440 and 1920 for every row above, including unknown /privacy. All had headings, no horizontal overflow and no unexpected uncaught exceptions. Venue retained 3:2 at each width. A deliberately blocked Venue import produced the recovery action. Reload restored the preview and full PNG link. Client navigation to Contact, Back and Forward restored the expected content.
- Mobile More, safe area, assistant enabled/disabled, keyboard and touch, 404 recovery, signed-out redirect and authenticated mock Gallery and Storage screens passed. Events grid, missing poster, modal focus/escape, details, fixture ticket URL, API failure/retry and Home slide navigation passed. No real checkout, analytics, contact submission or production media access.
- The three-reel local video fixture started one stream. Reduced motion and data saver each started zero streams, manual play worked and leaving the viewport paused playback. Offscreen pause does not guarantee immediate cancellation of buffered bytes. The Gallery smoke test covers posters, video decoding, keyboard, swipe, zoom, favorites and admin workflows.
- npm run build including tsc -b passed without a large chunk warning. Git whitespace passed. Gallery 31/31 and hosting 17/17 passed. Storage 18/20 passed. Two unchanged formatting assertions expect decimal points where fr-FR emits commas (0,5 B and 18,75%). Gallery and storage Edge smoke tests passed.
- ESLint still reports 34 errors, with the same file/rule multiset as before. Nine are in touched files, covering effect state updates and a context refresh export. No unrelated lint edits.
- Remaining checks include physical phones, cross-browser rendering, map label review at venue conditions, production data distributions, exhaustive calendar controls and visual comparison of every transition. Controlled tests do not measure real-user outcomes. The short run showed slower Venue, FAQ, Experience and some other cold page samples. Route requests and media timing warrant repeated field measurements before further bundling changes.

## File inventory

New files

- PERFORMANCE-REPORT.md records measurements and review notes.
- src/components/common/RouteBoundary.tsx and src/components/common/route-status.css provide recovery and loading presentation.
- src/components/home/DeferredSection.tsx and src/components/home/useReelPlayback.ts delay sections and coordinate playback.
- src/components/experience/photos.ts maps local sources. The ten new assets/gallery-{1..5}-{720,1440}.webp files and src/pages/style/festival-map-preview.webp are listed above.
- src/services/public.service.ts holds anonymous-facing handlers.

Modified files grouped by directory

- src/App.tsx and vite.config.ts split routes, styles and shared icons.
- src/layout/Navbar.tsx and Footer.tsx defer hidden or distant logos. Navbar and src/context/WebsiteSettingsContext.tsx consume public handlers.
- src/components/events/EventListingCard.tsx and UpcomingEventsSection.tsx control poster priority and public data imports.
- src/components/experience/ExperiencePreviewSection.tsx, src/components/faq/FAQPreviewSection.tsx and src/components/gallery/GalleryPreviewSection.tsx use responsive local images or isolated public imports.
- src/components/home/FestivalReelCard.tsx, FestivalReelsSection.tsx and festival-reels.css coordinate playback and reserve opening space. Empty feeds use a local photo behind the message.
- src/pages/Home.tsx, Calendar.tsx and Gallery.tsx handle deferred sections, loading geometry and media priorities.
- src/pages/BirthdayFreeEntry.tsx, Events.tsx, EventDetails.tsx, Experience.tsx and Venue.tsx update image delivery or public imports.
- src/pages/Contact.tsx, Faq.tsx and Tickets.tsx isolate public service imports.
- src/pages/style/event-details.css, gallery.css, home.css and venue.css adjust fallback requests, skeletons, placeholders and map sizing.
- src/services/api.service.ts coordinates anonymous reads. In that directory contact.service.ts, events.service.ts, experience.service.ts, faq.service.ts, gallery.service.ts, settings.service.ts and ticket.service.ts retain compatibility with the separated handlers.
- tests/gallery-ui-smoke.mjs waits for the deferred album and checks posters before lightbox playback.

No files deleted.

## Production chunk inventory

Names omit build hashes. Sizes are bytes. Route names identify the screen, Section names identify deferred Home sections, Admin names and Dashboard identify protected tools or login. EventForm and the service chunks below are admin dependencies. Index contains the runtime, shared layout, public handlers, global CSS and router. Shell groups shared icons. Other helpers cover dates, posters, media, favorites, responsive sources and venue contact information.

| Chunk | Raw | Gzip |
|---|---:|---:|
| AdminCalendar.css | 12024 | 2468 |
| AdminCalendar.js | 9893 | 2877 |
| AdminEventCreate.js | 2168 | 1010 |
| AdminEventCreate.css | 12589 | 2489 |
| AdminEventEdit.css | 3804 | 1083 |
| AdminEventEdit.js | 3813 | 1587 |
| AdminEvents.js | 12397 | 3467 |
| AdminEvents.css | 19387 | 3316 |
| AdminExperience.css | 17894 | 3134 |
| AdminExperience.js | 18367 | 4400 |
| AdminFAQ.js | 18524 | 4627 |
| AdminFAQ.css | 21451 | 3531 |
| AdminGallery.js | 32614 | 8530 |
| AdminGallery.css | 29506 | 4756 |
| AdminLayout.css | 20692 | 3903 |
| AdminLayout.js | 14769 | 4317 |
| AdminLogin.css | 7643 | 1995 |
| AdminLogin.js | 4160 | 1503 |
| AdminMainEvent.css | 15174 | 2684 |
| AdminMainEvent.js | 13359 | 3247 |
| AdminMessages.js | 10475 | 3157 |
| AdminMessages.css | 10824 | 2310 |
| AdminSettings.js | 17032 | 4548 |
| AdminSettings.css | 9863 | 1982 |
| AdminStorage.css | 11121 | 2279 |
| AdminStorage.js | 27432 | 8051 |
| AdminTickets.css | 14946 | 2812 |
| AdminTickets.js | 16233 | 4111 |
| BirthdayFreeEntry.js | 11838 | 2885 |
| BirthdayFreeEntry.css | 14917 | 3773 |
| Calendar.css | 17056 | 3597 |
| Calendar.js | 13892 | 3421 |
| Contact.js | 8001 | 2342 |
| Contact.css | 5892 | 1676 |
| contact.service.js | 278 | 163 |
| Dashboard.js | 15407 | 3809 |
| Dashboard.css | 16323 | 3027 |
| eventDates.js | 520 | 268 |
| EventDetails.js | 8157 | 1949 |
| EventDetails.css | 15442 | 3519 |
| EventForm.js | 15316 | 4018 |
| EventPoster.js | 693 | 403 |
| Events.css | 12858 | 3177 |
| Events.js | 9311 | 2602 |
| events.service.js | 507 | 255 |
| Experience.js | 7365 | 2185 |
| Experience.css | 9307 | 2165 |
| ExperiencePreviewSection.js | 6902 | 2334 |
| ExperiencePreviewSection.css | 8710 | 2309 |
| Faq.css | 6915 | 1973 |
| Faq.js | 4921 | 1684 |
| FAQPreviewSection.css | 7601 | 2051 |
| FAQPreviewSection.js | 3915 | 1248 |
| Gallery.js | 8996 | 3012 |
| Gallery.css | 6757 | 1991 |
| gallery.service.js | 3036 | 1162 |
| GalleryMedia.css | 800 | 414 |
| GalleryMedia.js | 1150 | 659 |
| GalleryPreviewSection.js | 5005 | 1865 |
| GalleryPreviewSection.css | 4731 | 1517 |
| Home.css | 16538 | 3622 |
| Home.js | 11603 | 3690 |
| index.js | 277881 | 87593 |
| index.css | 47232 | 10488 |
| notifications.service.js | 374 | 217 |
| photos.js | 1127 | 439 |
| PremiumExperiencesSection.js | 7252 | 2168 |
| PremiumExperiencesSection.css | 11091 | 2653 |
| shell.js | 10712 | 3718 |
| ticket.service.js | 98 | 113 |
| Tickets.css | 14724 | 3289 |
| Tickets.js | 14127 | 3905 |
| UpcomingEventsSection.css | 17773 | 3662 |
| UpcomingEventsSection.js | 86872 | 26453 |
| useGalleryFavorites.js | 3330 | 1508 |
| Venue.css | 3243 | 1080 |
| Venue.js | 2927 | 1117 |
| venueContact.js | 322 | 253 |
