"use client";

import { site } from "@/data/site";
import { BrandIcon } from "@/components/ui/BrandIcon";

type SocialLinksProps = {
  label: string;
  className?: string;
  iconClassName?: string;
  linkClassName?: string;
};

export function SocialLinks({
  label,
  className = "",
  iconClassName = "size-5",
  linkClassName = "",
}: SocialLinksProps) {
  return (
    <nav aria-label={label} className={className}>
      {site.socials.map((social) => (
        <a
          key={social.id}
          href={social.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`MrAirboy on ${social.label}`}
          className={`inline-flex items-center gap-2 transition-colors hover:text-sky ${linkClassName}`}
        >
          <BrandIcon name={social.id} className={iconClassName} />
          <span className="sr-only">{social.label}</span>
        </a>
      ))}
    </nav>
  );
}
