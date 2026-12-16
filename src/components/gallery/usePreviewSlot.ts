import { useEffect, useRef, useState } from "react";

// Keep the first preview ahead of nearby tiles. Full-size viewers bypass the queue.
const starts = new Map<Element, () => void>();
const waiting = new Set<Element>();
let observer: IntersectionObserver | undefined;
let active = 0;

function pump() {
  if (active >= 3) return;
  // Observer entries may arrive out of visual order, especially after filtering.
  const tiles = [...waiting].sort((a, b) =>
    a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
  );
  for (const tile of tiles) {
    if (active >= 3) break;
    waiting.delete(tile);
    starts.get(tile)?.();
  }
}

function observe(tile: Element) {
  observer ??= new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting && starts.has(entry.target)) waiting.add(entry.target);
      else waiting.delete(entry.target);
    }
    pump();
  }, { rootMargin: "240px 0px" });
  observer.observe(tile);
}

export function usePreviewSlot(enabled: boolean, priority: boolean) {
  const image = useRef<HTMLImageElement>(null);
  const [started, setStarted] = useState(false);
  const release = useRef<() => void>(() => {});
  useEffect(() => {
    const node = image.current;
    if (!enabled || !node) return;

    let acquired = false;
    starts.set(node, () => {
      acquired = true;
      active++;
      starts.delete(node);
      observer?.unobserve(node);
      setStarted(true);
    });
    release.current = () => {
      observer?.unobserve(node);
      waiting.delete(node);
      starts.delete(node);
      if (acquired) {
        acquired = false;
        active--;
        pump();
      }
    };
    if (priority || !("IntersectionObserver" in window)) {
      waiting.add(node);
      pump();
    } else {
      observe(node);
    }
    return release.current;
  }, [enabled, priority]);

  return { image, ready: !enabled || started, release };
}
