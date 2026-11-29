"use client";

import { gsap, ScrollTrigger, useGSAP } from "@/components/animations/gsap";
import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import { introScrollScreens } from "@/components/aircraft/aircraftFlight";
import { markIntroComplete } from "./introGate";

export function SiteIntro() {
  const root = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const logo = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  useLayoutEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    markIntroComplete();
    setVisible(false);
  }, []);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const frameEl = frame.current;
      const logoEl = logo.current;
      const hero = document.getElementById("top");
      if (!frameEl || !logoEl || !hero) return;

      markIntroComplete();
      gsap.set(frameEl, { transformOrigin: "50% 50%" });

      const timeline = gsap.timeline({
        defaults: { ease: "power1.inOut" },
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: () => `+=${Math.round(window.innerHeight * introScrollScreens)}`,
          scrub: 0.35,
          invalidateOnRefresh: true,
          id: "intro-window",
        },
      });

      timeline
        .to(frameEl, { scale: 4.2, duration: 1 }, 0)
        .to(frameEl, { autoAlpha: 0, duration: 0.42 }, 0.52)
        .to(logoEl, { autoAlpha: 0, duration: 0.34 }, 0.58);

      return () => {
        timeline.scrollTrigger?.kill();
        timeline.kill();
        ScrollTrigger.getById("intro-window")?.kill();
      };
    },
    { scope: root },
  );

  if (!visible) return null;

  return (
    <div ref={root} className="site-intro pointer-events-none fixed inset-0 z-40">
      <div ref={frame} className="absolute inset-0 origin-center will-change-transform">
        <img src="/media/window/sky.webp" alt="" className="absolute inset-0 h-full w-full object-cover" />
        <img src="/media/window/outer.webp" alt="" className="absolute inset-0 h-full w-full object-cover" />
        <img src="/media/window/inner.webp" alt="" className="absolute inset-0 h-full w-full object-cover" />
      </div>
      <div ref={logo} className="absolute inset-0 flex items-center justify-center">
        <Image
          src="/brand/mrairboy-logo-header.png"
          alt=""
          width={300}
          height={208}
          priority
          className="h-auto w-[clamp(7.5rem,18vh,11.5rem)] drop-shadow-[0_10px_24px_rgba(0,0,0,0.35)]"
        />
      </div>
    </div>
  );
}
