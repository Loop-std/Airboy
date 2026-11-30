"use client";

import { cinematicEase, gsap, useGSAP } from "@/components/animations/gsap";
import { heroPinScreens, introScrollScreens } from "@/components/aircraft/aircraftFlight";
import { markHeroMediaReady, subscribeIntroComplete } from "@/components/intro/introGate";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef } from "react";

const HERO_VIDEO =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260808_112712_da9d53df-6d27-4b12-bdf6-aa9dc2622bdf.mp4";

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { dictionary } = useLanguage();
  const copy = dictionary.hero;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { markHeroMediaReady(); return; }
    video.muted = true;
    video.defaultMuted = true;

    const tryPlay = () => {
      if (!video.paused && video.currentTime > 0) return;
      const pending = video.play();
      if (pending) pending.catch(() => undefined);
    };

    const markReady = () => markHeroMediaReady();
    if (video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) markReady();
    tryPlay();
    video.addEventListener("loadeddata", tryPlay);
    video.addEventListener("canplay", tryPlay);
    video.addEventListener("canplay", markReady);
    video.addEventListener("error", markReady);
    const onVisible = () => {
      if (document.visibilityState === "visible") tryPlay();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      video.removeEventListener("loadeddata", tryPlay);
      video.removeEventListener("canplay", tryPlay);
      video.removeEventListener("canplay", markReady);
      video.removeEventListener("error", markReady);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  useGSAP(
    () => {
      const motion = gsap.matchMedia();
      let started = false;
      const play = () => {
        if (started) return;
        started = true;
        motion.add("(prefers-reduced-motion: no-preference)", () => {
        const lines = gsap.utils.toArray<HTMLElement>("[data-hero='line']");
        const overline = root.current?.querySelector("[data-hero='overline']");
        const copyBlock = root.current?.querySelector("[data-hero='copy']");
        const actions = root.current?.querySelector("[data-hero='actions']");
        const meta = root.current?.querySelector("[data-hero='meta']");

        const timeline = gsap.timeline({ defaults: { ease: cinematicEase } });
        timeline
          .from(overline ?? {}, { autoAlpha: 0, y: 18, duration: 0.9 }, 0.15)
          .from(lines, { autoAlpha: 0, y: 28, duration: 1.05, stagger: 0.08 }, 0.28)
          .from(copyBlock ?? {}, { autoAlpha: 0, y: 18, duration: 0.85 }, 0.62)
          .from(meta ?? {}, { autoAlpha: 0, y: 12, duration: 0.7 }, 0.78)
          .from(actions ?? {}, { autoAlpha: 0, y: 14, duration: 0.75 }, 0.92);
        });
      };
      const stop = subscribeIntroComplete(play);
      return () => {
        stop();
        motion.revert();
      };
    },
    { scope: root },
  );

  useGSAP(
    () => {
      const stage = root.current?.querySelector("[data-hero='stage']");
      const media = root.current?.querySelector("[data-hero='media']");
      const cue = root.current?.querySelector("[data-hero='cue']");
      if (!stage || !media) return;

      const motion = gsap.matchMedia();
      const approach = (screens: number, mediaScale: number, origin: string) => {
        const intro = introScrollScreens;
        const timeline = gsap.timeline({
          defaults: { ease: "power1.inOut" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${Math.round(window.innerHeight * (intro + screens))}`,
            pin: true,
            scrub: 0.35,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            id: "hero-approach",
          },
        });
        timeline
          .fromTo(media, { scale: 1, transformOrigin: "center center" }, { scale: mediaScale, duration: screens }, intro)
          .fromTo(
            stage,
            { autoAlpha: 1, y: 0, scale: 1, transformOrigin: origin },
            { autoAlpha: 0, y: -24, scale: 1.04, duration: screens * 0.7 },
            intro + screens * 0.28,
          )
          .to(cue ?? {}, { autoAlpha: 0, duration: 0.3, ease: "power1.out" }, intro);
      };

      motion.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () =>
        approach(heroPinScreens.desktop, 1.22, "18% center"),
      );
      motion.add("(min-width: 768px) and (max-width: 1023px) and (prefers-reduced-motion: no-preference)", () =>
        approach(heroPinScreens.tablet, 1.12, "22% 70%"),
      );
      motion.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () =>
        approach(heroPinScreens.mobile, 1.08, "18% 78%"),
      );

      return () => motion.revert();
    },
    { scope: root },
  );

  return (
    <section id="top" ref={root} className="horizon-hero relative min-h-[100svh] overflow-hidden bg-black text-white">
      <div data-hero="media" className="pointer-events-none absolute inset-0 will-change-transform" aria-hidden="true">
        <video
          ref={videoRef}
          className="hero-video absolute inset-0 h-full w-full object-cover"
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
        >
          <source src={HERO_VIDEO} type="video/mp4" />
        </video>
        <div className="hero-video-shade absolute inset-0" />
      </div>

      <div
        data-hero="stage"
        className="relative z-[2] mx-auto flex min-h-[100svh] w-full max-w-[90rem] flex-col justify-end px-[max(1.25rem,env(safe-area-inset-left))] pt-28 pr-[max(1.25rem,env(safe-area-inset-right))] pb-[max(3.5rem,env(safe-area-inset-bottom))] will-change-transform md:px-10 md:pt-32 lg:justify-center lg:pb-24"
      >
        <div className="horizon-hero-copy w-full max-w-[22rem] md:max-w-[26rem] lg:max-w-[34rem]">
          <p data-hero="overline" className="font-display text-[0.72rem] font-medium tracking-[0.22em] text-white/65 uppercase">
            {copy.overline}
          </p>
          <h1 className="mt-4 font-display text-[2.7rem] leading-[0.94] font-medium tracking-[-0.04em] text-white md:mt-5 md:text-[3.35rem] lg:text-[4.15rem]">
            {copy.lines.map((line) => (
              <span key={line} className="block">
                <span data-hero="line" className="block">
                  {line}
                </span>
              </span>
            ))}
          </h1>
          <p data-hero="copy" className="mt-5 max-w-[34ch] font-display text-base leading-relaxed text-white/80 md:mt-6">
            {copy.sub}
          </p>
          <div
            data-hero="meta"
            className="mt-5 flex flex-wrap gap-x-5 gap-y-1 font-display text-[0.68rem] tracking-[0.12em] text-white/50 uppercase"
          >
            <span>{copy.metaPath}</span>
            <span>{copy.metaHours}</span>
          </div>
          <div data-hero="actions" className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 md:mt-8">
            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 font-display text-sm font-medium text-black transition-[background-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white/88 active:scale-[0.98]"
            >
              {copy.primary}
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </a>
            <a
              href="#resources"
              className="inline-flex items-center font-display text-sm text-white/88 underline decoration-transparent underline-offset-4 transition-colors duration-300 hover:text-white hover:decoration-white/70"
            >
              {copy.secondary}
            </a>
          </div>
        </div>
      </div>
      <p
        data-hero="cue"
        className="pointer-events-none absolute right-[max(1.25rem,env(safe-area-inset-right))] bottom-[max(1.35rem,env(safe-area-inset-bottom))] z-[3] hidden items-center gap-3 font-display text-[0.68rem] tracking-[0.18em] text-white/70 uppercase md:flex"
      >
        <span className="h-px w-10 bg-white/55" aria-hidden="true" />
        {copy.cue}
      </p>
    </section>
  );
}
