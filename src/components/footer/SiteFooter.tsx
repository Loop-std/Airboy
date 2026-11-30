"use client";

import { useLanguage } from "@/components/providers/LanguageProvider";
import { Logo } from "@/components/ui/Logo";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { site } from "@/data/site";
import { Clock, Mail, Phone } from "lucide-react";
import { useEffect, useState } from "react";

const VIDEO =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260901_122529_931c22c8-8d2d-47c0-ad51-b97f56a91e42.mp4";
const POSTER =
  "https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/4f690bd1-881a-4192-82f2-d714d34c8fb9.png";

export function SiteFooter() {
  const { dictionary } = useLanguage();
  const copy = dictionary.footer;
  const [year, setYear] = useState(2026);

  useEffect(() => {
    const timer = window.setTimeout(() => setYear(new Date().getFullYear()), 0);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <footer className="site-footer horizon-footer">
      <div className="footer-media" aria-hidden="true">
        <video className="footer-bg" autoPlay muted loop playsInline preload="metadata" poster={POSTER}>
          <source src={VIDEO} type="video/mp4" />
        </video>
      </div>
      <div className="footer-inner">
        <div className="footer-grid">
          <div className="brand">
            <div className="brand-lockup">
              <Logo className="brand-mark" />
            </div>
            <p className="brand-name">{copy.tagline}</p>
            <ul className="contact-list">
              <li>
                <Mail aria-hidden="true" strokeWidth={1.8} />
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </li>
              <li>
                <Phone aria-hidden="true" strokeWidth={1.8} />
                <a href={`tel:${site.phoneTel}`}>{site.phoneDisplay}</a>
              </li>
              <li>
                <Clock aria-hidden="true" strokeWidth={1.8} />
                <span>{dictionary.contact.hours}</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <SocialLinks label={copy.social} className="socials" />
          <p className="legal">
            © {year} MrAirboy. {copy.copy}
          </p>
        </div>
      </div>
    </footer>
  );
}
