"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import HoverVideoPlayer from "react-hover-video-player";

type HoverVideoPreviewProps = {
  frameSrc: string;
  videoSrc: string;
  posterSrc: string;
  videoWidth: number;
  videoHeight: number;
};

export default function HoverVideoPreview({
  frameSrc,
  videoSrc,
  posterSrc,
  videoWidth,
  videoHeight,
}: HoverVideoPreviewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasPlayed, setHasPlayed] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    const onPlaying = () => setHasPlayed(true);
    video.addEventListener("playing", onPlaying, { once: true });

    return () => video.removeEventListener("playing", onPlaying);
  }, []);

  return (
    <div className="relative w-full overflow-hidden">
      <Image
        src={frameSrc}
        alt=""
        sizes="(min-width: 1024px) 33vw, 100vw"
        width={1226}
        height={922}
        className="pointer-events-none relative z-10 w-full"
      />
      <div className="absolute bottom-0 left-0 top-0 h-full">
        <HoverVideoPlayer
          videoSrc={videoSrc}
          videoRef={videoRef}
          className="h-full w-full object-contain"
          videoClassName="h-full object-cover"
          videoStyle={{ aspectRatio: `${videoWidth} / ${videoHeight}` }}
          preload="none"
          pausedOverlay={
            hasPlayed ? null : (
              <Image
                src={posterSrc}
                alt=""
                sizes="(min-width: 1024px) 33vw, 100vw"
                width={videoWidth}
                height={videoHeight}
                className="h-full w-full object-cover"
              />
            )
          }
        />
      </div>
    </div>
  );
}
