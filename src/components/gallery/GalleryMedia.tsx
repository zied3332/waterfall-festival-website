import { useState, type ImgHTMLAttributes } from "react";
import { ImageOff, VideoOff } from "lucide-react";
import { getApiMediaUrl } from "../../services/api.service";
import { usePreviewSlot } from "./usePreviewSlot";
import "./gallery-media.css";

type GalleryMediaProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "onError"> & {
  src?: string | null;
  preview?: boolean;
  poster?: string | null;
  mediaType?: "IMAGE" | "VIDEO";
  controls?: boolean;
  muted?: boolean;
  autoPlay?: boolean;
  playsInline?: boolean;
  preload?: "none" | "metadata" | "auto";
  fallbackClassName?: string;
};

/** A failed asset stays associated with its real record; never substitute another photo. */
export default function GalleryMedia(props: GalleryMediaProps) {
  return <Media key={JSON.stringify([props.mediaType, props.src, props.poster])} {...props} />;
}

function Media({ src, poster, preview, alt, mediaType = "IMAGE", controls = false, muted = true, autoPlay = false, playsInline = true, preload = "metadata", className = "", fallbackClassName = "", ...imageProps }: GalleryMediaProps) {
  const url = getApiMediaUrl(src);
  const thumbnail = getApiMediaUrl(poster);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [retryOriginal, setRetryOriginal] = useState(false);
  const useThumbnail = preview && thumbnail !== null && thumbnail !== url && !retryOriginal;
  const { image, ready, release } = usePreviewSlot(
    !!preview && mediaType === "IMAGE" && !!url && !loaded && !failed,
    imageProps.fetchPriority === "high",
  );
  const label = alt?.trim() || (mediaType === "VIDEO" ? "Gallery video" : "Gallery image");
  function handleError() {
    console.warn(`Gallery ${mediaType.toLowerCase()} could not load: ${label}`, url);
    release.current();
    setFailed(true);
  }
  if (!url || failed) {
    const Icon = mediaType === "VIDEO" ? VideoOff : ImageOff;
    return <div className={`gallery-media-fallback ${className} ${fallbackClassName}`} role="img" aria-label={`${label}: ${mediaType === "VIDEO" ? "video" : "image"} unavailable`}>
      <Icon size={24} aria-hidden="true" />
      <span>{mediaType === "VIDEO" ? "Video unavailable" : "Image unavailable"}</span>
      <small>{url ? "The media file could not be loaded." : "No valid media URL was provided."}</small>
    </div>;
  }
  if (mediaType === "VIDEO") {
    return <video key={url} className={className} src={url} poster={thumbnail ?? undefined}
      data-no-poster={(preview && !thumbnail) || undefined}
      controls={controls} muted={muted} autoPlay={autoPlay} playsInline={playsInline} preload={preload}
      onError={handleError} aria-label={label} />;
  }
  const source = useThumbnail ? thumbnail : url;
  function finish() {
    release.current();
    setLoaded(true);
  }

  return (
    <img {...imageProps} ref={image} className={className}
      src={ready ? source : undefined} alt={ready ? label : ""}
      data-gallery-loading={!loaded || undefined}
      onLoad={finish}
      onError={() => {
        if (useThumbnail) setRetryOriginal(true);
        else handleError();
      }}
    />
  );
}
