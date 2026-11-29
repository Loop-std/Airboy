"use client";

import { gsap, useGSAP } from "@/components/animations/gsap";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useRef } from "react";

export function Introduction() {
  const root = useRef<HTMLElement>(null);
  const { dictionary } = useLanguage();
  const copy = dictionary.about;

  useGSAP(
    () => {
      const motion = gsap.matchMedia();
      motion.add("(prefers-reduced-motion: no-preference)", () => {
        const photo = root.current?.querySelector("[data-about='photo']");
        const text = root.current?.querySelector("[data-about='text']");
        if (photo) {
          gsap.from(photo, {
            clipPath: "inset(8% 0 0 0)",
            duration: 1,
            ease: "power3.out",
            scrollTrigger: { trigger: photo, start: "top 80%" },
          });
        }
        if (text) {
          gsap.from(text, {
            y: 28,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: { trigger: text, start: "top 82%" },
          });
        }
      });
      return () => motion.revert();
    },
    { scope: root },
  );

  return (
    <section id="about" ref={root} className="bg-ivory text-navy">
      <div className="mx-auto grid w-full max-w-[90rem] items-start gap-12 px-5 py-24 md:px-10 lg:grid-cols-12 lg:gap-8 lg:py-36">
        <figure data-about="photo" className="lg:col-span-5 lg:col-start-1">
          <div className="relative aspect-[3/4] overflow-hidden bg-navy/10">
            <Image
              src="/media/mrairboy-hq.jpg"
              alt={copy.imageAlt}
              fill
              sizes="(min-width: 1024px) 38vw, 100vw"
              className="object-cover object-top"
            />
          </div>
          <figcaption className="mt-4 font-mono text-[0.68rem] tracking-[0.2em] text-deep/70 uppercase">
            {copy.caption}
          </figcaption>
        </figure>

        <div data-about="text" className="lg:col-span-6 lg:col-start-7 lg:pt-20">
          <p className="font-mono text-[0.72rem] tracking-[0.24em] text-sky uppercase">{copy.kicker}</p>
          <h2 className="mt-5 font-display text-[clamp(3rem,6vw,5.6rem)] leading-[0.92] tracking-[-0.04em]">
            <span className="block">{copy.title[0]}</span>
            <span className="block">{copy.title[1]}</span>
          </h2>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-deep">{copy.lead}</p>
          <ol className="mt-12 border-t border-navy/15">
            {copy.points.map((point, index) => (
              <li key={point} className="grid grid-cols-[3rem_1fr] items-baseline gap-4 border-b border-navy/15 py-5">
                <span className="font-mono text-xs tracking-[0.16em] text-sky">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="text-base leading-relaxed">{point}</span>
              </li>
            ))}
          </ol>
          <a href="#resources" className="mt-10 inline-flex items-center gap-2 text-sm font-medium">
            {copy.cta}
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
