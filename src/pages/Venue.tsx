import type { MouseEventHandler } from "react";
import {
  Bot,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";

import { useWebsiteSettings } from "../context/WebsiteSettingsContext";

import mapPreview from "./style/festival-map-preview.webp";
import festivalMap from "./style/festival-map.png";

import {
  googleMapsUrl,
  phoneHref,
  venueAddress,
  venueName,
  whatsappHref,
} from "./venueContact";

import "./style/venue.css";

const mapItems = [
  { number: "🚪", name: "Entrance" },
  { number: "1", name: "Main Stage" },
  { number: "2", name: "Sky Stage" },
  { number: "3", name: "Secret Stage" },
  { number: "4", name: "Panorama Stage" },
  { number: "VIP", name: "VIP Zone" },
  { number: "🚻", name: "Toilets" },
  { number: "⛑", name: "First Aid" },
  { number: "🍔", name: "Food Area" },
  { number: "🅿", name: "Parking Area" },
];

function Venue({ openChat }: { openChat?: MouseEventHandler<HTMLButtonElement> }) {
  const { settings } =
    useWebsiteSettings();

  const festivalName =
    settings?.festivalName?.trim() ||
    "Waterfall Festival";

  const assistantName =
    settings?.assistantName?.trim() ||
    "AI Assistant";

  return (
    <section className="venue-page">
      <div className="venue-container">
        <p className="venue-label">
          Venue
        </p>

        <h1 className="venue-title">
          Festival Map
        </h1>

        <p className="venue-description">
          Explore {festivalName} before you
          arrive. Find every stage, food
          court, VIP area, parking zone, and
          important facility at{" "}
          {venueName}.
        </p>

        <div className="venue-grid">
          <div className="venue-map-card">
            <a href={festivalMap} target="_blank" rel="noopener noreferrer">
              <img
                src={mapPreview}
                width={1536}
                height={1024}
                fetchPriority="high"
                alt={`${festivalName} venue map`}
                className="venue-map-image"
                onError={(event) => {
                  if (event.currentTarget.getAttribute("src") !== festivalMap) {
                    event.currentTarget.src = festivalMap;
                  }
                }}
              />
              View full-resolution map
            </a>
          </div>

          <div className="venue-info-card">
            <h2>Key Locations</h2>

            <div className="venue-list">
              {mapItems.map((item) => (
                <div
                  className="venue-list-item"
                  key={item.name}
                >
                  <div
                    className="venue-icon"
                    aria-hidden="true"
                  >
                    {item.number}
                  </div>

                  <p>{item.name}</p>
                </div>
              ))}
            </div>

            <div className="venue-contact">
              <div className="venue-contact__item">
                <MapPin
                  size={18}
                  aria-hidden="true"
                />

                <div>
                  <span>Venue</span>
                  <strong>
                    {venueName}
                  </strong>
                  <p>{venueAddress}</p>
                </div>
              </div>

              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="venue-button"
              >
                <MapPin
                  size={17}
                  aria-hidden="true"
                />
                Open in Google Maps
              </a>

              <a
                href={phoneHref}
                className="venue-button"
              >
                <Phone
                  size={17}
                  aria-hidden="true"
                />
                Call Venue
              </a>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="venue-button"
              >
                <MessageCircle
                  size={17}
                  aria-hidden="true"
                />
                WhatsApp
              </a>

              {openChat && (
                <button
                  type="button"
                  className="venue-button"
                  onClick={openChat}
                  aria-controls="festival-chat"
                  aria-label={`Ask ${assistantName} about the venue`}
                >
                  <Bot
                    size={17}
                    aria-hidden="true"
                  />
                  Ask {assistantName}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Venue;