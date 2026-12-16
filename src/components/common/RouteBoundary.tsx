import { Component, type ReactNode } from "react";
import { Link } from "react-router-dom";
import "./route-status.css";

export default class RouteBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;

    // Reload the document to pick up fresh chunk URLs after a deployment.
    return (
      <section className="route-status" role="alert">
        <h1>This page couldn't load</h1>
        <p>Check your connection and try again.</p>
        <button type="button" onClick={() => window.location.reload()}>
          Reload page
        </button>
        <Link to="/">Return to Home</Link>
      </section>
    );
  }
}
