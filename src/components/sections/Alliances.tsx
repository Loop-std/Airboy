"use client";

import { gsap, useGSAP } from "@/components/animations/gsap";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { HorizonConnections } from "@/components/horizon/Horizon";
import { alliances } from "@/data/site";
import type { Locale } from "@/types/content";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

function clockLocale(locale: Locale) {
  if (locale === "hi") return "hi-IN";
  if (locale === "te") return "te-IN";
  return "en-GB";
}

function formatClock(timeZone: string, locale: Locale) {
  return new Intl.DateTimeFormat(clockLocale(locale), {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone,
  }).format(new Date());
}

function formatOffset(timeZone: string) {
  const part = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    timeZoneName: "shortOffset",
    hour: "2-digit",
    minute: "2-digit",
  })
    .formatToParts(new Date())
    .find((item) => item.type === "timeZoneName");
  return (part?.value ?? "").replace("GMT", "UTC");
}

export function Alliances() {
  const root = useRef<HTMLElement>(null);
  const { locale, dictionary } = useLanguage();
  const copy = dictionary.alliances;
  const [clocks, setClocks] = useState<Record<string, { time: string; offset: string }>>({});

  useEffect(() => {
    const update = () => {
      const next: Record<string, { time: string; offset: string }> = {};
      for (const row of alliances) {
        next[row.id] = { time: formatClock(row.timeZone, locale), offset: formatOffset(row.timeZone) };
      }
      setClocks(next);
    };
    const start = window.setTimeout(update, 0);
    const timer = window.setInterval(update, 30000);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(timer);
    };
  }, [locale]);

  useGSAP(
    () => {
      const motion = gsap.matchMedia();
      motion.add("(prefers-reduced-motion: no-preference)", () => {
        const rows = root.current?.querySelectorAll("[data-row]");
        if (!rows?.length) return;
        gsap.from(rows, {
          y: 16,
          duration: 0.55,
          stagger: 0.05,
          ease: "power2.out",
          scrollTrigger: { trigger: root.current, start: "top 75%" },
        });
      });
      return () => motion.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="alliances-title" className="bg-ivory text-navy">
      <div className="mx-auto w-full max-w-[90rem] px-5 py-24 md:px-10 lg:py-32">
        <h2 id="alliances-title" className="font-display text-[clamp(2.6rem,5vw,4.4rem)] leading-none tracking-[-0.04em]">
          {copy.title}
        </h2>

        <HorizonConnections />
        <div className="mt-12" role="table" aria-label={copy.title}>
          <div
            role="row"
            className="hidden grid-cols-[4.5rem_1.4fr_0.8fr_0.8fr_0.7fr_0.5fr_1fr] gap-4 border-b border-navy/20 pb-3 font-mono text-[0.65rem] tracking-[0.16em] text-navy/65 uppercase lg:grid"
          >
            <span role="columnheader">{copy.columns.flag}</span>
            <span role="columnheader">{copy.columns.country}</span>
            <span role="columnheader">{copy.columns.time}</span>
            <span role="columnheader">{copy.columns.offset}</span>
            <span role="columnheader">{copy.columns.flight}</span>
            <span role="columnheader">{copy.columns.gate}</span>
            <span role="columnheader">{copy.columns.status}</span>
          </div>

          {alliances.map((row) => (
            <div
              key={row.id}
              data-row=""
              role="row"
              className="grid grid-cols-2 gap-x-4 gap-y-3 border-b border-navy/15 py-6 lg:grid-cols-[4.5rem_1.4fr_0.8fr_0.8fr_0.7fr_0.5fr_1fr] lg:items-center lg:gap-4 lg:py-4"
            >
              <div role="cell" className="col-span-2 flex items-center gap-3 lg:col-span-1 lg:contents">
                <Image src={row.flag} alt="" width={32} height={22} unoptimized className="h-5 w-auto" />
                <span className="font-display text-2xl lg:font-sans lg:text-base">{copy.countries[row.id]}</span>
              </div>
              <Cell label={copy.columns.time} value={clocks[row.id]?.time ?? "––:––"} />
              <Cell label={copy.columns.offset} value={clocks[row.id]?.offset ?? "UTC––:––"} />
              <Cell label={copy.columns.flight} value={row.flight} />
              <Cell label={copy.columns.gate} value={row.gate} />
              <div role="cell" className="col-span-2 lg:col-span-1">
                <span className="font-mono text-[0.65rem] tracking-[0.14em] text-navy/55 uppercase lg:hidden">
                  {copy.columns.status}
                </span>
                <span className="mt-1 inline-flex items-center gap-2 font-mono text-xs tracking-[0.12em] uppercase lg:mt-0">
                  <span className="size-1.5 bg-sky" aria-hidden="true" />
                  {copy.statuses[row.status]}
                </span>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-8 max-w-3xl text-sm leading-relaxed text-navy/80">{copy.note}</p>
      </div>
    </section>
  );
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div role="cell">
      <span className="font-mono text-[0.65rem] tracking-[0.14em] text-navy/55 uppercase lg:hidden">{label}</span>
      <span className="mt-1 block font-mono text-sm tracking-wide lg:mt-0">{value}</span>
    </div>
  );
}
