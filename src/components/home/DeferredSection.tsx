import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";

export default function DeferredSection({ id, children }: {
  id: string;
  children: ReactNode;
}) {
  const anchor = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(() => !("IntersectionObserver" in window));

  useEffect(() => {
    if (ready || !anchor.current) return;
    const node = anchor.current;
    const watch = (distance: number) => {
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          setReady(true);
          observer.disconnect();
        }
      }, { rootMargin: distance + "px 0px" });
      observer.observe(node);
      return observer;
    };

    let observer = watch(id === "upcoming-events" ? 150 : 400);
    // Allow more time for album metadata once the visitor starts exploring.
    function prepareAlbum() {
      observer.disconnect();
      observer = watch(1500);
    }
    if (id === "gallery-preview") {
      window.addEventListener("scroll", prepareAlbum, { once: true, passive: true });
    }
    return () => {
      window.removeEventListener("scroll", prepareAlbum);
      observer.disconnect();
    };
  }, [id, ready]);

  const placeholder = <div className="home-section-placeholder" aria-hidden="true" />;
  return (
    <div ref={anchor} id={id} className="home-section-anchor">
      <Suspense fallback={placeholder}>{ready ? children : placeholder}</Suspense>
    </div>
  );
}
