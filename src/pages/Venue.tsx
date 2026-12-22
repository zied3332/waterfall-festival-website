import type { MouseEventHandler } from "react";
import { Link } from "react-router-dom";
import {
  Bot, Car, Cross, Crown, DoorOpen, MapPin, MessageCircle, Phone, Toilet, Utensils,
} from "lucide-react";
import { useWebsiteSettings } from "../context/WebsiteSettingsContext";
import VenueMap from "./VenueMap";
import {
  phoneHref, phoneNumber, venueAddress, venueListingUrl, venueName, whatsappHref,
} from "./venueContact";
import "./style/compact-hero.css";
import "./style/venue.css";

const stages = ["Main Stage", "Sky Stage", "Secret Stage", "Panorama Stage"];
const facilities = [
  { name: "Entrance", Icon: DoorOpen },
  { name: "VIP Zone", Icon: Crown },
  { name: "Food Area", Icon: Utensils },
  { name: "Parking Area", Icon: Car },
  { name: "Toilets", Icon: Toilet },
  { name: "First Aid", Icon: Cross },
];

export default function Venue({ openChat }: { openChat?: MouseEventHandler<HTMLButtonElement> }) {
  const { settings } = useWebsiteSettings();
  const showContact = settings?.contactFormEnabled !== false;

  return (
    <div className="venue-page">
      <header className="compact-hero">
        <div className="compact-hero-content">
          <p className="compact-hero-label">The Venue</p>
          <h1 className="compact-hero-title">Explore Waterfall</h1>
          <p className="compact-hero-description">Ban Tai, Koh Phangan, Thailand</p>
        </div>
      </header>

      <div className="venue-content">
        <section className="venue-arrival">
          <div>
            <h2>{venueName}</h2>
            <p>{venueAddress}</p>
            <a href={phoneHref}>{phoneNumber}</a>
          </div>
          <div className="venue-actions">
            <a className="venue-button venue-primary" href={venueListingUrl} target="_blank" rel="noopener noreferrer">
              <MapPin aria-hidden="true" /> OPEN IN GOOGLE MAPS
            </a>
            <a className="venue-button" href={phoneHref}><Phone aria-hidden="true" /> Call Venue</a>
            <a className="venue-button" href={whatsappHref} target="_blank" rel="noopener noreferrer">
              <MessageCircle aria-hidden="true" /> WhatsApp
            </a>
          </div>
        </section>

        <div className="venue-layout">
          <VenueMap />
          <div className="venue-legend">
            <section>
              <h2>Festival Stages</h2>
              <ol>
                {stages.map((stage, index) => (
                  <li key={stage}><span>{index + 1}</span>{stage}</li>
                ))}
              </ol>
            </section>
            <section>
              <h2>Facilities</h2>
              <ul>
                {facilities.map(({ name, Icon }) => (
                  <li key={name}><Icon aria-hidden="true" />{name}</li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        {(showContact || openChat) && (
          <section className="venue-support">
            <h2>Need help getting here?</h2>
            {showContact && <Link className="venue-button venue-primary" to="/contact">Contact Us</Link>}
            {openChat && (
              <button type="button" className="venue-button" onClick={openChat} aria-controls="festival-chat">
                <Bot aria-hidden="true" /> Chat with our assistant
              </button>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
