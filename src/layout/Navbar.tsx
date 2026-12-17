import {
  useEffect,
  useState,
} from "react";

import {
  Link,
  NavLink,
} from "react-router-dom";

import { Ticket } from "lucide-react";
import MobileNavigation from "./MobileNavigation";
import type { Event as FestivalEvent } from "../types/event";

import {
  FaFacebookF,
  FaInstagram,
  FaTiktok,
  FaYoutube,
} from "react-icons/fa6";

import { useWebsiteSettings } from "../context/WebsiteSettingsContext";

import {
  getHomepageEvent,
} from "../services/public.service";

import "./Navbar.css";

import fallbackLogo from "./logo.png";

type NavigationLink = {
  label: string;
  to: string;
  isVisible: boolean;
  external?: boolean;
  mobileOnly?: boolean;
};

type SocialLink = {
  label: string;
  href: string | null | undefined;
  icon: React.ComponentType<{
    size?: number;
    "aria-hidden"?: boolean | "true" | "false";
  }>;
  size: number;
};

const FALLBACK_TICKETS_URL =
  "https://www.eventpop.me/e/169991";

function resolveImageUrl(
  configuredUrl: string | null | undefined,
  fallbackUrl: string,
): string {
  const value = configuredUrl?.trim();

  if (!value) {
    return fallbackUrl;
  }

  if (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("data:") ||
    value.startsWith("blob:")
  ) {
    return value;
  }

  return fallbackUrl;
}

export default function Navbar() {
  const [upcoming, setUpcoming] = useState<FestivalEvent | null>();
  const [ticketsUrl, setTicketsUrl] = useState(FALLBACK_TICKETS_URL);

  const { settings } =
    useWebsiteSettings();

  const festivalName =
    settings?.festivalName?.trim() ||
    "Waterfall Festival";

  const desktopLogo = resolveImageUrl(
    settings?.logoUrl,
    fallbackLogo,
  );

  const eventsPageEnabled =
    settings?.eventsPageEnabled ?? true;

  const ticketsPageEnabled =
    settings?.ticketsPageEnabled ?? true;

  const experiencePageEnabled =
    settings?.experiencePageEnabled ?? true;

  const galleryPageEnabled =
    settings?.galleryPageEnabled ?? true;

  const faqPageEnabled =
    settings?.faqPageEnabled ?? true;

  const navigationLinks: NavigationLink[] = [
    {
      label: "Home",
      to: "/",
      isVisible: true,
    },
    {
      label: "Events",
      to: "/events",
      isVisible: eventsPageEnabled,
    },
    {
      label: "Calendar",
      to: "/calendar",
      isVisible: true,
      mobileOnly: true,
    },
    {
      label: "Tickets",
      to: ticketsUrl,
      isVisible: ticketsPageEnabled,
      external: true,
    },
    {
      label: "Experience",
      to: "/experience",
      isVisible: experiencePageEnabled,
    },
    {
      label: "Gallery",
      to: "/gallery",
      isVisible: galleryPageEnabled,
    },
    {
      label: "Venue",
      to: "/venue",
      isVisible: true,
    },
    {
      label: "Birthday Free Entry",
      to: "/birthday-free-entry",
      isVisible: true,
      mobileOnly: true,
    },
    {
      label: "FAQ",
      to: "/faq",
      isVisible: faqPageEnabled,
    },
    {
      label: "Contact",
      to: "/contact",
      isVisible: true,
    },
  ];

  const socialLinks: SocialLink[] = [
    {
      label: "Instagram",
      href: settings?.instagramUrl,
      icon: FaInstagram,
      size: 18,
    },
    {
      label: "Facebook",
      href: settings?.facebookUrl,
      icon: FaFacebookF,
      size: 16,
    },
    {
      label: "YouTube",
      href: settings?.youtubeUrl,
      icon: FaYoutube,
      size: 19,
    },
    {
      label: "TikTok",
      href: settings?.tiktokUrl,
      icon: FaTiktok,
      size: 17,
    },
  ];

  const visibleSocialLinks =
    socialLinks.filter(
      (
        socialLink,
      ): socialLink is SocialLink & {
        href: string;
      } =>
        typeof socialLink.href === "string" &&
        socialLink.href.trim().length > 0,
    );

  const showSocialLinks =
    settings?.showSocialLinksInFooter ?? true;

  const defaultLanguage =
    settings?.defaultLanguage
      ?.trim()
      .toUpperCase() || "EN";

  useEffect(() => {
    let disposed = false;
    let timer: number | undefined;
    let deadline = Infinity;

    function checkExpiry() {
      window.clearTimeout(timer);
      if (Date.now() >= deadline) {
        deadline = Infinity;
        setUpcoming(null);
        void loadSelection();
      } else if (Number.isFinite(deadline)) {
        timer = window.setTimeout(checkExpiry, Math.min(deadline - Date.now(), 2_147_483_647));
      }
    }

    async function loadSelection() {
      try {
        const result = await getHomepageEvent();
        if (disposed) return;
        setTicketsUrl(result.event?.ticketPurchaseUrl?.trim() || FALLBACK_TICKETS_URL);
        // Refresh at the backend switch or the start, without polling past events.
        const now = Date.now();
        const start = Date.parse(result.event?.date ?? "");
        const change = Date.parse(result.switchAt ?? "");
        setUpcoming(result.event?.status === "PUBLISHED" && start > now ? result.event : null);
        deadline = Math.min(start > now ? start : Infinity, change > now ? change : Infinity);
        checkExpiry();
      } catch {
        if (!disposed) setUpcoming(null);
      }
    }

    void loadSelection();
    document.addEventListener("visibilitychange", checkExpiry);
    window.addEventListener("pageshow", checkExpiry);
    return () => {
      disposed = true;
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", checkExpiry);
      window.removeEventListener("pageshow", checkExpiry);
    };
  }, []);

  return (
    <>
      {/* Desktop navigation */}
      <header className="navbar">
        <nav
          className="navbar__inner"
          aria-label="Main navigation"
        >
          <Link
            to="/"
            className="navbar__brand"
            aria-label={`${festivalName} homepage`}
          >
            <img
              loading="lazy"
              src={desktopLogo}
              alt={festivalName}
              className="navbar__logo"
              onError={(event) => {
                event.currentTarget.onerror =
                  null;

                event.currentTarget.src =
                  fallbackLogo;
              }}
            />
          </Link>

          <div className="navbar__links">
            {navigationLinks
              .filter(
                (navigationLink) =>
                  navigationLink.isVisible && !navigationLink.mobileOnly,
              )
              .map((navigationLink) =>
                navigationLink.external ? (
                  <a
                    key={navigationLink.to}
                    href={navigationLink.to}
                  >
                    {navigationLink.label}
                  </a>
                ) : (
                  <NavLink
                    key={navigationLink.to}
                    to={navigationLink.to}
                    end={
                      navigationLink.to === "/"
                    }
                  >
                    {navigationLink.label}
                  </NavLink>
                ),
              )}
          </div>

          <div className="navbar__right">
            {showSocialLinks &&
              visibleSocialLinks.length >
                0 && (
                <div
                  className="navbar__socials"
                  aria-label="Social media links"
                >
                  {visibleSocialLinks.map(
                    (socialLink) => {
                      const SocialIcon =
                        socialLink.icon;

                      return (
                        <a
                          key={
                            socialLink.label
                          }
                          href={
                            socialLink.href
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Visit ${festivalName} on ${socialLink.label}`}
                          title={
                            socialLink.label
                          }
                        >
                          <SocialIcon
                            size={
                              socialLink.size
                            }
                            aria-hidden="true"
                          />
                        </a>
                      );
                    },
                  )}
                </div>
              )}

            <select
              key={defaultLanguage}
              className="navbar__lang"
              defaultValue={
                defaultLanguage === "FR"
                  ? "FR"
                  : "EN"
              }
              aria-label="Website language"
            >
              <option value="EN">
                EN
              </option>

              <option value="FR">
                FR
              </option>
            </select>

            {ticketsPageEnabled && (
              <a
                href={ticketsUrl}
                className="navbar__button"
              >
                <Ticket
                  size={16}
                  aria-hidden="true"
                />

                Get Tickets
              </a>
            )}
          </div>
        </nav>
      </header>

      <MobileNavigation
        links={navigationLinks.filter(link => link.isVisible).map(link => ({
          label: link.label, to: link.external ? "/tickets" : link.to,
        }))}
        upcoming={upcoming}
        ticketsEnabled={ticketsPageEnabled}
        eventsEnabled={eventsPageEnabled}
      />
    </>
  );
}
