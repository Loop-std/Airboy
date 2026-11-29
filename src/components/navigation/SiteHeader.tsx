"use client";

import { cinematicEase, gsap, useGSAP } from "@/components/animations/gsap";
import { subscribeIntroComplete } from "@/components/intro/introGate";
import { Logo } from "@/components/ui/Logo";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useActiveSection } from "@/hooks/useActiveSection";
import type { Locale } from "@/types/content";
import { Menu, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

const locales: { id: Locale; short: string }[] = [
  { id: "en", short: "EN" },
  { id: "hi", short: "हिंदी" },
  { id: "te", short: "తెలుగు" },
];

export function SiteHeader() {
  const { locale, setLocale, dictionary } = useLanguage();
  const active = useActiveSection();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const header = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const drawer = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const copy = dictionary.nav;
  const lang = dictionary.lang;

  const links = [
    { id: "about", href: "#about", label: copy.about },
    { id: "resources", href: "#resources", label: copy.resources },
    { id: "contact", href: "#contact", label: copy.contact },
  ];

  useEffect(() => {
    const onScroll = () => {
      const hero = document.getElementById("top");
      const pastHero = hero ? hero.getBoundingClientRect().bottom <= 80 : window.scrollY > 16;
      setScrolled(pastHero);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const root = drawer.current;
    const focusable = root
      ? Array.from(root.querySelectorAll<HTMLElement>("a, button")).filter((node) => !node.hasAttribute("disabled"))
      : [];
    focusable[0]?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }
      if (event.key !== "Tab" || focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const button = menuButton.current;
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      button?.focus();
    };
  }, [open]);

  const solid = scrolled || open;
  const skip = locale === "hi" ? "सामग्री पर जाएँ" : locale === "te" ? "విషయానికి వెళ్లండి" : "Skip to content";

  useGSAP(
    () => {
      const motion = gsap.matchMedia();
      let started = false;
      const play = () => {
        if (started) return;
        started = true;
        motion.add("(prefers-reduced-motion: no-preference)", () => {
          gsap.from(bar.current, {
            y: 14,
            autoAlpha: 0,
            duration: 0.9,
            ease: cinematicEase,
          });
        });
      };
      const stop = subscribeIntroComplete(play);
      return () => {
        stop();
        motion.revert();
      };
    },
    { scope: header },
  );

  return (
    <header
      ref={header}
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        solid ? "border-b border-navy/10 bg-ivory text-navy" : "bg-transparent text-white"
      }`}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-[60] focus:bg-ivory focus:px-3 focus:py-2 focus:text-sm focus:text-navy"
      >
        {skip}
      </a>
      <div ref={bar} className="mx-auto flex h-[4.5rem] w-full max-w-[90rem] items-center justify-between gap-6 px-5 md:px-10">
        <a href="#top" className="shrink-0" aria-label="MrAirboy">
          <Logo priority className="h-11 w-auto" />
        </a>

        <nav aria-label={copy.primary} className="hidden items-center gap-8 lg:flex">
          {links.map((link, index) => (
            <a
              key={link.id}
              href={link.href}
              aria-current={active === link.id ? "true" : undefined}
              className={`group inline-flex items-baseline gap-2 text-sm tracking-wide transition-colors ${
                solid
                  ? active === link.id
                    ? "text-navy"
                    : "text-navy/70 hover:text-navy"
                  : active === link.id
                    ? "text-white"
                    : "text-white/72 hover:text-white"
              }`}
            >
              <span className="font-mono text-[0.65rem] tracking-[0.16em] text-sky">
                {String(index + 1).padStart(2, "0")}
              </span>
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <div
            role="group"
            aria-label={lang.label}
            className="hidden items-center gap-1 font-mono text-[0.68rem] tracking-[0.14em] sm:flex"
          >
            {locales.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={locale === item.id}
                aria-label={lang[item.id]}
                onClick={() => setLocale(item.id)}
                className={`px-2 py-1 transition-colors ${
                  solid
                    ? locale === item.id
                      ? "text-navy"
                      : "text-navy/50 hover:text-navy"
                    : locale === item.id
                      ? "text-white"
                      : "text-white/55 hover:text-white"
                }`}
              >
                {item.short}
              </button>
            ))}
          </div>
          <button
            ref={menuButton}
            type="button"
            className="inline-flex size-11 items-center justify-center lg:hidden"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            <span className="sr-only">{open ? copy.close : copy.menu}</span>
          </button>
        </div>
      </div>

      {open ? (
        <div
          ref={drawer}
          id={menuId}
          className="h-[calc(100svh-4.5rem)] overflow-y-auto border-t border-navy/10 bg-ivory px-6 py-8 lg:hidden"
        >
          <nav aria-label={copy.primary} className="flex flex-col">
            {links.map((link, index) => (
              <a
                key={link.id}
                href={link.href}
                onClick={() => setOpen(false)}
                className="flex items-baseline gap-4 border-b border-navy/10 py-5 font-display text-4xl tracking-tight"
              >
                <span className="font-mono text-xs text-sky">{String(index + 1).padStart(2, "0")}</span>
                {link.label}
              </a>
            ))}
          </nav>
          <div role="group" aria-label={lang.label} className="mt-8 flex gap-2">
            {locales.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={locale === item.id}
                aria-label={lang[item.id]}
                onClick={() => setLocale(item.id)}
                className={`border px-4 py-2 font-mono text-xs tracking-[0.14em] ${
                  locale === item.id ? "border-navy text-navy" : "border-navy/20 text-navy/60"
                }`}
              >
                {item.short}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </header>
  );
}
