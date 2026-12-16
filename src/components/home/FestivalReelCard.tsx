import {
  useRef,
  useState,
} from "react";

import {
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";

import {
  getApiMediaUrl,
} from "../../services/api.service";

import type {
  GalleryImage,
} from "../../types/gallery";

type FestivalReelCardProps = {
  video: GalleryImage;
};

export default function FestivalReelCard({
  video,
}: FestivalReelCardProps) {
  const videoRef =
    useRef<HTMLVideoElement | null>(
      null,
    );

  const [hasVideoError, setHasVideoError] =
    useState(false);

  const [status, setStatus] = useState<"paused" | "loading" | "buffering" | "playing">("paused");
  const [hasFrame, setHasFrame] = useState(false);
  const isPlaying = status !== "paused";

  const [isMuted, setIsMuted] =
    useState(true);

  /*
   * =========================================================
   * MEDIA URLS
   * =========================================================
   *
   * New gallery uploads are stored in the database as:
   *
   * /uploads/gallery/videos/example.mp4
   *
   * getApiMediaUrl() converts that into the complete backend URL.
   *
   * Existing absolute URLs are preserved.
   * =========================================================
   */

  const videoUrl =
    getApiMediaUrl(
      video.imageUrl,
    );

  const posterUrl =
    getApiMediaUrl(
      video.thumbnailUrl,
    );

  /*
   * =========================================================
   * VIDEO ERROR
   * =========================================================
   */

  function handleVideoError() {
    console.error(
      `Festival reel failed to load: ${video.title}`,
      videoUrl,
    );

    setHasVideoError(true);
    setStatus("paused");
  }

  /*
   * =========================================================
   * PLAY / PAUSE
   * =========================================================
   */

  async function togglePlayback() {
    const videoElement =
      videoRef.current;

    if (
      !videoElement ||
      !videoUrl ||
      hasVideoError
    ) {
      return;
    }

    try {
      if (
        videoElement.paused ||
        videoElement.ended
      ) {
        videoElement.dataset.manual = "play";
        await videoElement.play();

        return;
      }

      videoElement.dataset.manual = "pause";
      videoElement.pause();
    } catch {
      setStatus("paused");
    }
  }

  /*
   * =========================================================
   * SOUND
   * =========================================================
   */

  function toggleMuted() {
    const videoElement =
      videoRef.current;

    if (
      !videoElement ||
      !videoUrl ||
      hasVideoError
    ) {
      return;
    }

    const nextMuted =
      !videoElement.muted;

    videoElement.muted =
      nextMuted;

    setIsMuted(
      nextMuted,
    );
  }

  /*
   * =========================================================
   * RENDER
   * =========================================================
   */

  return (
    <article
      className="festival-reel-card"
    >
      <div className="festival-reel-card__media">
        {!hasVideoError && videoUrl ? (
          <video
            ref={videoRef}
            className="festival-reel-card__video"
            src={videoUrl}
            poster={
              posterUrl ??
              undefined
            }
            muted={isMuted}
            playsInline
            loop
            preload="none"
            onClick={
              togglePlayback
            }
            onError={
              handleVideoError
            }
            onPlay={() => setStatus("loading")}
            onLoadedData={() => setHasFrame(true)}
            onPlaying={() => {
              setHasFrame(true);
              setStatus("playing");
            }}
            onWaiting={event => {
              if (!event.currentTarget.paused) setStatus(hasFrame ? "buffering" : "loading");
            }}
            onStalled={event => {
              const video = event.currentTarget;
              if (!video.paused && video.readyState < 3) setStatus(hasFrame ? "buffering" : "loading");
            }}
            onPause={() => {
              setStatus("paused");
            }}
            onEnded={() => {
              setStatus("paused");
            }}
            aria-label={
              video.altText ??
              video.title
            }
          />
        ) : (
          <div className="festival-reel-card__error" role="img" aria-label={`${video.title}: video unavailable`}>
            <span>
              Video unavailable
            </span>
          </div>
        )}

        {!hasVideoError && videoUrl && (
          <>
            {(status === "loading" || status === "buffering" || (!posterUrl && !hasFrame)) && (
              <span className="festival-reel-card__status" role="status">
                {status === "buffering" ? "Buffering..." : status === "loading" ? "Loading video..." : "Play video"}
              </span>
            )}
            <button
              type="button"
              className={`festival-reel-card__play ${
                isPlaying
                  ? "festival-reel-card__play--playing"
                  : ""
              }`}
              onClick={
                togglePlayback
              }
              aria-label={
                isPlaying
                  ? `Pause ${video.title}`
                  : `Play ${video.title}`
              }
            >
              {isPlaying ? (
                <Pause
                  size={22}
                  aria-hidden="true"
                />
              ) : (
                <Play
                  size={26}
                  aria-hidden="true"
                />
              )}
            </button>

            <button
              type="button"
              className="festival-reel-card__sound"
              onClick={
                toggleMuted
              }
              aria-label={
                isMuted
                  ? `Unmute ${video.title}`
                  : `Mute ${video.title}`
              }
            >
              {isMuted ? (
                <VolumeX
                  size={18}
                  aria-hidden="true"
                />
              ) : (
                <Volume2
                  size={18}
                  aria-hidden="true"
                />
              )}
            </button>
          </>
        )}

        <div
          className="festival-reel-card__gradient"
          aria-hidden="true"
        />

        <div className="festival-reel-card__content">
          <span className="festival-reel-card__badge">
            Festival Reel
          </span>

          <h3>
            {video.title}
          </h3>

          {video.description && (
            <p>
              {video.description}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}