"use client";

import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { site } from "@/data/site";
import { Clock, Mail, Phone } from "lucide-react";

export function Contact() {
  const { dictionary } = useLanguage();
  const copy = dictionary.contact;

  return (
    <section id="contact" className="horizon-contact bg-ivory text-navy">
      <div className="mx-auto grid w-full max-w-[90rem] gap-16 px-5 py-24 md:px-10 lg:grid-cols-12 lg:py-32">
        <div className="lg:col-span-5">
          <p className="font-mono text-[0.72rem] tracking-[0.24em] text-sky uppercase">{copy.kicker}</p>
          <h2 className="mt-5 font-display text-[clamp(2.8rem,5vw,4.6rem)] leading-[0.95] tracking-[-0.04em]">
            <span className="block">{copy.title[0]}</span>
            <span className="block">{copy.title[1]}</span>
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-deep">{copy.lead}</p>
          <ul className="mt-10 space-y-4 text-base">
            <li>
              <a href={`mailto:${site.email}`} className="inline-flex items-center gap-3 hover:text-sky">
                <Mail aria-hidden="true" className="size-4" />
                <span className="sr-only">{copy.emailLabel}</span>
                {site.email}
              </a>
            </li>
            <li>
              <a href={`tel:${site.phoneTel}`} className="inline-flex items-center gap-3 hover:text-sky">
                <Phone aria-hidden="true" className="size-4" />
                <span className="sr-only">{copy.phoneLabel}</span>
                {site.phoneDisplay}
              </a>
            </li>
            <li className="inline-flex items-start gap-3">
              <Clock aria-hidden="true" className="mt-1 size-4 shrink-0" />
              <span>{copy.hours}</span>
            </li>
          </ul>
          <p className="mt-10 font-mono text-[0.68rem] tracking-[0.18em] uppercase text-deep/70">{copy.follow}</p>
          <SocialLinks label={dictionary.footer.social} className="mt-4 flex gap-5" />
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <EnquiryForm />
        </div>
      </div>
    </section>
  );
}
