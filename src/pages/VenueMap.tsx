import { useRef, useState, type TouchEvent } from "react";
import { Maximize2, Minus, Plus, X } from "lucide-react";
import mapPreview from "./style/festival-map-preview.webp";
import festivalMap from "./style/festival-map.png";

const mapAlt = "Waterfall Festival map showing the four stages, entrance and facilities";

export default function VenueMap() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const pinch = useRef(0);
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [zoom, setZoom] = useState(1);

  function zoomTo(value: number, clientX?: number, clientY?: number) {
    const area = viewport.current;
    const image = area?.querySelector("img");
    if (!area || !image) return;

    // Keep the point under the pinch (or the center for buttons) stationary.
    const scale = Math.min(8, Math.max(1, value));
    const before = image.getBoundingClientRect();
    const bounds = area.getBoundingClientRect();
    const x = clientX ?? bounds.left + bounds.width / 2;
    const y = clientY ?? bounds.top + bounds.height / 2;
    image.style.setProperty("--zoom", String(scale));
    const after = image.getBoundingClientRect();
    area.scrollBy(
      after.left + (x - before.left) * after.width / before.width - x,
      after.top + (y - before.top) * after.height / before.height - y,
    );
    setZoom(scale);
  }

  function handlePinch(event: TouchEvent) {
    if (event.touches.length !== 2) {
      pinch.current = 0;
      return;
    }
    const a = event.touches[0];
    const b = event.touches[1];
    const distance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    if (pinch.current) {
      zoomTo(zoom * distance / pinch.current, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
    }
    pinch.current = distance;
  }

  return (
    <section className="venue-map">
      <h2>Festival Map</h2>
      <button ref={trigger} type="button" aria-haspopup="dialog" onClick={() => {
        setOpen(true);
        dialog.current?.showModal();
      }}>
        <img src={mapPreview} width={1536} height={1024} alt={mapAlt} />
        <span className="venue-button"><Maximize2 aria-hidden="true" /> View Full-Size Map</span>
      </button>

      <dialog ref={dialog} aria-label="Full-size festival map" onClose={() => {
        setOpen(false);
        setZoom(1);
        setFailed(false);
        pinch.current = 0;
        trigger.current?.focus({ preventScroll: true });
      }}>
        <div className="venue-toolbar">
          <button type="button" aria-label="Zoom out" disabled={zoom <= 1} onClick={() => zoomTo(zoom / 2)}><Minus /></button>
          <button type="button" onClick={() => zoomTo(1)}>Fit map</button>
          <button type="button" aria-label="Zoom in" disabled={zoom >= 8} onClick={() => zoomTo(zoom * 2)}><Plus /></button>
          <button type="button" aria-label="Close map" onClick={() => dialog.current?.close()}><X /></button>
        </div>
        <div className="venue-viewport" ref={viewport} tabIndex={0} role="region" aria-label="Zoomable festival map"
          onTouchStart={handlePinch} onTouchMove={handlePinch} onTouchEnd={handlePinch} onTouchCancel={handlePinch}>
          {open && (
            <img src={failed ? mapPreview : festivalMap} width={1536} height={1024} alt={mapAlt}
              onError={() => setFailed(true)} />
          )}
        </div>
        {failed && <p role="status">Full-size map unavailable. Showing the preview.</p>}
      </dialog>
    </section>
  );
}
