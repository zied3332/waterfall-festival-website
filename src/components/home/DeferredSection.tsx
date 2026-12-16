import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";

export default function DeferredSection({ id, children }: {
  id: string;
  children: ReactNode;
}) {
  const anchor = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(() => !("IntersectionObserver" in window));

  useEffect(() => {
    if (ready || !anchor.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setReady(true);
        observer.disconnect();
      }
    }, { rootMargin: id === "upcoming-events" ? "150px 0px" : "400px 0px" });
    observer.observe(anchor.current);
    return () => observer.disconnect();
  }, [id, ready]);

  const placeholder = <div className="home-section-placeholder" aria-hidden="true" />;
  return (
    <div ref={anchor} id={id} className="home-section-anchor">
      <Suspense fallback={placeholder}>{ready ? children : placeholder}</Suspense>
    </div>
  );
}
