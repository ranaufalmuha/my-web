"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { PROJECTS } from "@/shared/assets/projects";
import ConcaveCarousel from "@/shared/components/react-bits/concave-carousel";
import { PAGE_REVEAL_EVENT } from "@/shared/components/layouts/AppShell";
import { useTilt } from "@/shared/hooks/useTilt";

const reelItems = PROJECTS.map((item) => ({
  src: `/projects/${item.slug}/thumbnail.webp`,
  alt: item.alt,
  preview: {
    webm: `/projects/${item.slug}/preview.webm`,
    mp4: `/projects/${item.slug}/preview.mp4`,
  },
}));

export default function HeroSection() {
  const [entered, setEntered] = useState(false);

  // preloader global (AppShell) selesai → portrait baru masuk. Backstop 4s
  // supaya portrait tidak pernah tertinggal invisible kalau event terlewat.
  useEffect(() => {
    const reveal = () => setEntered(true);
    window.addEventListener(PAGE_REVEAL_EVENT, reveal);
    const cap = setTimeout(reveal, 4000);

    return () => {
      window.removeEventListener(PAGE_REVEAL_EVENT, reveal);
      clearTimeout(cap);
    };
  }, []);

  // character paling depan → ikut reaksi kursor, lebih halus dari dinding
  const meTiltRef = useTilt({
    max: 10,
    reverse: false,
    scale: 1,
    speed: 900,
    "full-page-listening": true,
  });

  return (
    <div id="hero" className="relative md:h-screen">
      <section
        id="hero-screen"
        className="h-dvh md:h-screen relative overflow-hidden flex items-center justify-center bg-background border-b border-foreground/20"
      >
        <h1 className="sr-only">
          Ranaufal — Software Engineer, Frontend Builder, Web3 Explorer
        </h1>

        {/* ========================================================
          CAROUSEL — di belakang character. Rotasi kursor terjadi
          di dalam scene 3D (camera orbit), bukan CSS transform.
          Teks di dinding drum-nya, jadi lekuknya persis sama.
        ======================================================== */}
        <ConcaveCarousel
          items={reelItems}
          autoplay="drift"
          speed={0.16}
          size={0.32}
          radius={0}
          reflection={0}
          grayscale={1}
          gap={28}
          pointerTilt={14}
          wheel={false}
          pauseOnHover
          captions={false}
          controls={false}
          backgroundColor="transparent"
          ariaLabel="Gallery of Ranaufal's work"
          className="absolute inset-0 z-0"
          wallText={{
            texts: [
              "Software Engineer",
              "Product Engineer",
              "Blockchain Enthusiast",
              "Artificial Intelligence",
            ],
            interval: 2.4,
            size: 0.62,
            accentFont: '"Fraunces-Italic"',
          }}
          wallAction={{ label: "Book a Call", href: "/#booking", size: 0.18, x: 0.9 }}
        />

        <div
          ref={meTiltRef}
          className="pointer-events-none absolute inset-0 z-20"
        >
          <Image
            src="/images/me/me.png"
            alt="Portrait of Ranaufal"
            width={1086}
            height={1448}
            priority
            className={`absolute left-1/2 top-[28.5vh] -translate-x-1/2 w-auto max-h-[62vh] md:top-[21vh] md:max-h-[78vh] ${entered ? "animate-portrait-in" : "opacity-0"}`}
          />
        </div>
      </section>
    </div>
  );
}
