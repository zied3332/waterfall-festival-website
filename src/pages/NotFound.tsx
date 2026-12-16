import { Link } from "react-router-dom";
import "./style/compact-hero.css";
import "./style/not-found.css";

export default function NotFound() {
  return (
    <section className="compact-hero not-found" aria-labelledby="not-found-title">
      <div className="compact-hero-content">
        <p className="compact-hero-label">Waterfall Festival / 404</p>
        <h1 className="compact-hero-title" id="not-found-title">
          Page Not Found
        </h1>
        <p className="compact-hero-description">
          We couldn't find this page. Check the address or explore upcoming festival dates.
        </p>
        <div className="not-found__actions">
          <Link to="/">Return to Home</Link>
          <Link to="/events">Browse Events</Link>
        </div>
      </div>
    </section>
  );
}
