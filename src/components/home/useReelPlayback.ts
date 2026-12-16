import { useEffect, type RefObject } from "react";
import type { GalleryImage } from "../../types/gallery";

type Connection = EventTarget & { saveData?: boolean };

// One observer for the track. Prefer the current reel while it remains
// visible, so adjacent desktop cards cannot all start downloading at once.
export function useReelPlayback(
  track: RefObject<HTMLDivElement | null>,
  videos: GalleryImage[],
) {
  useEffect(() => {
    const container = track.current;
    if (!container || !videos.length) return;

    const reels = Array.from(container.querySelectorAll("video"));
    const visible = new Set<HTMLVideoElement>();
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: Connection }).connection;
    let active: HTMLVideoElement | undefined;

    function select(reel?: HTMLVideoElement) {
      if (active && active !== reel) {
        active.pause();
        active.preload = "none";
      }
      active = reel;
    }

    function update() {
      if (document.hidden) {
        active?.pause();
        return;
      }
      if (!active || !visible.has(active) || active.error) {
        select(reels.find((item) => visible.has(item) && !item.error));
      }
      if (!active) return;
      if (motion.matches || connection?.saveData) {
        if (active.dataset.manual !== "play") active.pause();
        return;
      }
      if (active.paused && active.dataset.manual !== "pause") {
        void active.play().catch(() => {
          // The play button remains available if autoplay is blocked.
        });
      }
    }

    function handlePlay(event: Event) {
      if (event.target instanceof HTMLVideoElement) select(event.target);
    }

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const video = entry.target as HTMLVideoElement;
        if (entry.intersectionRatio >= 0.45) visible.add(video);
        else visible.delete(video);
      }
      update();
    }, { threshold: 0.45 });

    // Start only the first visible candidate before the observer's first callback.
    const first = reels[0];
    const bounds = first?.getBoundingClientRect();
    if (bounds && bounds.top < innerHeight && bounds.bottom > 0 &&
        !document.hidden && !motion.matches && !connection?.saveData) {
      select(first);
      first.preload = "metadata";
    }
    reels.forEach((video) => observer.observe(video));
    container.addEventListener("play", handlePlay, true);
    container.addEventListener("error", update, true);
    motion.addEventListener("change", update);
    connection?.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      container.removeEventListener("play", handlePlay, true);
      container.removeEventListener("error", update, true);
      motion.removeEventListener("change", update);
      connection?.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      reels.forEach((video) => video.pause());
    };
  }, [track, videos]);
}
