"use client";

import Image from "next/image";
import HoverVideoPlayer from "react-hover-video-player";

export default function Journey() {
  return (
    <div className="relative w-full overflow-hidden">
      <Image
        src="/images/the-journey/journey-browser.png"
        alt=""
        sizes="(min-width: 1024px) 33vw, 100vw"
        width={1226}
        height={922}
        className="pointer-events-none relative z-10 w-full"
      />
      <div className="absolute bottom-0 left-0 top-0 h-full">
        <HoverVideoPlayer
          videoSrc="https://annl25wby5ov7nyc.public.blob.vercel-storage.com/journey-preview.mp4"
          className="h-full w-full object-contain"
          videoClassName="h-full object-cover"
          videoStyle={{ aspectRatio: "1228 / 924" }}
          preload="none"
          pausedOverlay={
            <Image
              src="/images/the-journey/journey-preview-poster.jpg"
              alt=""
              sizes="(min-width: 1024px) 33vw, 100vw"
              width={1228}
              height={924}
              className="h-full w-full object-cover"
            />
          }
        />
      </div>
    </div>
  );
}
