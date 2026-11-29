"use client";

import { gsap, ScrollTrigger, useGSAP } from "@/components/animations/gsap";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { roadmapMedia } from "@/data/site";
import Image from "next/image";
import { useRef, useState } from "react";

const ROUTE =
  "M60 16 C60 90 104 140 82 214 S22 320 58 400 S108 520 64 600 S28 700 60 784";

export function Roadmap() {
  const root = useRef<HTMLElement>(null);
  const route = useRef<SVGPathElement>(null);
  const plane = useRef<SVGGElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const { dictionary } = useLanguage();
  const resources = dictionary.resources;
  const copy = dictionary.roadmap;
  const [active, setActive] = useState(-1);

  useGSAP(
    () => {
      const motion = gsap.matchMedia();
      const path = route.current;
      const marker = plane.current;
      const items = list.current ? Array.from(list.current.querySelectorAll<HTMLElement>("[data-stage]")) : [];

      const place = (progress: number) => {
        if (!path || !marker) return;
        const length = path.getTotalLength();
        if (!length) return;
        const distance = length * gsap.utils.clamp(0, 1, progress);
        const point = path.getPointAtLength(distance);
        const ahead = path.getPointAtLength(Math.min(length, distance + 12));
        const angle = (Math.atan2(ahead.y - point.y, ahead.x - point.x) * 180) / Math.PI;
        gsap.set(marker, { x: point.x, y: point.y, rotation: angle, transformOrigin: "0px 0px" });
      };

      motion.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        if (!path || !list.current) return;
        const length = path.getTotalLength();
        gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
        place(0);
        ScrollTrigger.create({
          trigger: list.current,
          start: "top 68%",
          end: "bottom 55%",
          scrub: 0.45,
          onUpdate(self) {
            gsap.set(path, { strokeDashoffset: length * (1 - self.progress) });
            place(self.progress);
          },
        });

        items.forEach((item, index) => {
          ScrollTrigger.create({
            trigger: item,
            start: "top 62%",
            end: "bottom 40%",
            onToggle(self) {
              if (self.isActive) setActive(index);
            },
          });
        });
      });

      motion.add("(min-width: 1024px) and (prefers-reduced-motion: reduce)", () => {
        if (!path) return;
        const length = path.getTotalLength();
        gsap.set(path, { strokeDasharray: length, strokeDashoffset: 0 });
        place(0);
      });

      motion.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
        items.forEach((item) => {
          gsap.from(item, {
            y: 24,
            duration: 0.7,
            ease: "power2.out",
            scrollTrigger: { trigger: item, start: "top 88%" },
          });
        });
      });

      return () => motion.revert();
    },
    { scope: root },
  );

  return (
    <section id="resources" ref={root} className="bg-ivory text-navy">
      <div className="mx-auto w-full max-w-[90rem] px-5 pt-24 md:px-10 lg:pt-32">
        <p className="font-mono text-[0.72rem] tracking-[0.24em] text-sky uppercase">{resources.kicker}</p>
        <h2 className="mt-5 max-w-4xl font-display text-[clamp(2.8rem,5.6vw,5rem)] leading-[0.94] tracking-[-0.04em]">
          <span className="block">{resources.title[0]}</span>
          <span className="block text-navy/80">{resources.title[1]}</span>
        </h2>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-navy/75">{resources.lead}</p>
        <div className="mt-16 max-w-3xl border-t border-navy/15 pt-8">
          <p className="font-mono text-[0.72rem] tracking-[0.24em] text-sky uppercase">{copy.kicker}</p>
          <p className="mt-4 font-display text-[clamp(2rem,4vw,3.4rem)] leading-[1] tracking-[-0.03em]">
            {copy.title[0]} {copy.title[1]}
          </p>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-navy/70">{copy.lead}</p>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-[90rem] px-5 pb-24 md:px-10 lg:grid-cols-[9.5rem_minmax(0,1fr)] lg:pb-32">
        <div className="relative hidden lg:block" aria-hidden="true">
          <div className="sticky top-24 h-[calc(100vh-7rem)]">
            <svg viewBox="0 0 120 800" className="h-full w-full" preserveAspectRatio="xMidYMid meet">
              <path d={ROUTE} fill="none" stroke="rgba(23,90,103,0.22)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
              <path
                ref={route}
                d={ROUTE}
                fill="none"
                stroke="#7397B8"
                strokeWidth="1.75"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
              <g ref={plane}>
                <path
                  d="M-9 0 H7 M-1 0 L3 -6 M-1 0 L3 6 M4.5 0 L8 -2.4 M4.5 0 L8 2.4"
                  fill="none"
                  stroke="#175A67"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            </svg>
          </div>
        </div>

        <ol ref={list} aria-label={copy.label} className="mt-12 border-l border-sky/50 lg:mt-20 lg:border-l-0">
          {copy.items.map((item, index) => (
            <li
              key={roadmapMedia[index]}
              id={`stage-${index + 1}`}
              data-stage=""
              className={`milestone scroll-mt-28 border-b border-navy/10 py-12 pl-6 lg:grid lg:grid-cols-12 lg:gap-8 lg:py-20 lg:pl-0 ${
                active === index ? "is-active" : ""
              }`}
            >
              <div className="lg:col-span-5">
                <p className="stage-index font-mono text-xs tracking-[0.2em] text-sky">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-4 font-display text-[clamp(2rem,3vw,3.15rem)] leading-[1.02] tracking-[-0.03em]">
                  {item.title}
                </h3>
                <p className="mt-5 max-w-md text-base leading-relaxed text-navy/75">{item.description}</p>
              </div>
              <div className={`relative mt-8 aspect-[16/10] overflow-hidden bg-navy/10 lg:mt-0 lg:col-span-6 ${index % 2 === 0 ? "lg:col-start-7" : "lg:col-start-6"}`}>
                <Image
                  src={roadmapMedia[index]}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 46vw, 100vw"
                  className="object-cover"
                />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
