"use client";

import Image from "next/image";
import HoverVideoPlayer from "react-hover-video-player";

export default function GenshinCompanion() {
  return (
    <div className="relative w-full overflow-hidden">
      <Image
        src="/images/genshin/genshin-browser.png"
        alt=""
        sizes="(min-width: 1024px) 33vw, 100vw"
        width={1226}
        height={922}
        className="pointer-events-none relative z-10 w-full"
      />
      <div className="absolute bottom-0 left-0 top-0 h-full">
        <HoverVideoPlayer
          videoSrc="https://annl25wby5ov7nyc.public.blob.vercel-storage.com/genshin-preview.mp4"
          className="h-full w-full object-contain"
          videoClassName="h-full object-cover"
          videoStyle={{ aspectRatio: "960 / 540" }}
          preload="none"
          pausedOverlay={
            <Image
              src="/images/genshin/genshin-preview-poster.jpg"
              alt=""
              sizes="(min-width: 1024px) 33vw, 100vw"
              width={960}
              height={540}
              className="h-full w-full object-cover"
            />
          }
        />
      </div>
    </div>
  );
}
