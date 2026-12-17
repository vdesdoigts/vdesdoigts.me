"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { EffectCards } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-cards";
import { Swiper, SwiperSlide, type SwiperRef } from "swiper/react";
import "./sorarium.css";

export default function CollectionSwiperItem() {
  const swiperRef = useRef<SwiperRef>(null);
  const direction = useRef<"next" | "prev">("next");
  const [hovered, setHovered] = useState<boolean>(false);

  useEffect(() => {
    if (!hovered) {
      return;
    }

    const swipe = () => {
      const swiper = swiperRef.current?.swiper;
      if (!swiper) {
        return;
      }

      if (swiper.isEnd) {
        direction.current = "prev";
        swiper.slidePrev();
      } else if (swiper.isBeginning) {
        direction.current = "next";
        swiper.slideNext();
      } else if (direction.current === "next") {
        swiper.slideNext();
      } else {
        swiper.slidePrev();
      }
    };

    const timeout = setTimeout(swipe, 500);
    const interval = setInterval(swipe, 2800);

    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, [hovered]);

  const onMouseEnter = () => {
    setHovered(true);
  };

  const onMouseLeave = () => {
    setHovered(false);
  };

  return (
    <div className="relative w-full">
      <Image
        src="/images/sorarium/sorarium-white-bg.png"
        alt=""
        sizes="(min-width: 1024px) 33vw, 100vw"
        width={1226}
        height={922}
      />
      <div
        className="absolute left-0 top-0 flex h-full w-full flex-col py-4"
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      >
        <div className="flex h-full w-full flex-col justify-center">
          <Swiper
            ref={swiperRef}
            allowTouchMove={false}
            effect={"cards"}
            grabCursor={true}
            modules={[EffectCards]}
            initialSlide={1}
            speed={600}
          >
            <SwiperSlide>
              <Image
                src="/images/sorarium/lebron-james.webp"
                alt="LeBron James Sorare card"
                width={257}
                height={416}
                style={{
                  maxWidth: "100%",
                  height: "auto",
                }}
              />
            </SwiperSlide>
            <SwiperSlide>
              <Image
                src="/images/sorarium/jaylen-brown.webp"
                alt="Jaylen Brown Sorare card"
                width={257}
                height={416}
                style={{
                  maxWidth: "100%",
                  height: "auto",
                }}
              />
            </SwiperSlide>
            <SwiperSlide>
              <Image
                src="/images/sorarium/joel-embiid.webp"
                alt="Joel Embiid Sorare card"
                width={257}
                height={416}
                style={{
                  maxWidth: "100%",
                  height: "auto",
                }}
              />
            </SwiperSlide>
          </Swiper>
        </div>
      </div>
    </div>
  );
}
