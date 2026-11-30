"use client";

import { useLanguage } from "@/components/providers/LanguageProvider";
import { publishedStats } from "@/data/site";

export function Statistics() {
  const { dictionary } = useLanguage();
  const copy = dictionary.stats;

  return (
    <section aria-labelledby="published-figures" className="horizon-stats bg-paper text-navy">
      <div className="mx-auto w-full max-w-[90rem] px-5 py-24 md:px-10 lg:py-32">
        <h2 id="published-figures" className="font-mono text-[0.72rem] tracking-[0.24em] text-sky uppercase">
          {copy.kicker}
        </h2>
        <dl className="mt-12 grid md:grid-cols-[1.35fr_1fr_1fr]">
          {copy.labels.map((label, index) => (
            <div
              key={label}
              className="border-t border-navy/15 py-8 md:border-t-0 md:border-l md:px-8 md:py-0 md:first:border-l-0 md:first:pl-0"
            >
              <dt className="max-w-[14rem] text-sm leading-relaxed text-deep">{label}</dt>
              <dd className="mt-4 font-display text-[clamp(4.5rem,9vw,7.5rem)] leading-none tracking-[-0.05em] tabular-nums">
                {publishedStats[index]}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-12 max-w-2xl text-sm leading-relaxed text-deep">{copy.note}</p>
      </div>
    </section>
  );
}
