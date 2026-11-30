"use client";

import { gsap, ScrollTrigger, useGSAP } from "@/components/animations/gsap";
import { resolveChapterElement } from "./aircraftChapters";
import {
  desktopFlight,
  heroPinScreens,
  introScrollScreens,
  mobileFlight,
  tabletFlight,
  type FlightBeat,
  type FlightChapter,
} from "./aircraftFlight";
import { clonePose, setAircraftPose, type AircraftPose } from "./aircraftPose";

type PoseProxy = {
  px: number;
  py: number;
  pz: number;
  rx: number;
  ry: number;
  rz: number;
  scale: number;
  cx: number;
  cy: number;
  cz: number;
  tx: number;
  ty: number;
  tz: number;
  fov: number;
};

function toProxy(pose: AircraftPose): PoseProxy {
  return {
    px: pose.position[0],
    py: pose.position[1],
    pz: pose.position[2],
    rx: pose.rotation[0],
    ry: pose.rotation[1],
    rz: pose.rotation[2],
    scale: pose.scale,
    cx: pose.cameraPosition[0],
    cy: pose.cameraPosition[1],
    cz: pose.cameraPosition[2],
    tx: pose.cameraTarget[0],
    ty: pose.cameraTarget[1],
    tz: pose.cameraTarget[2],
    fov: pose.fov,
  };
}

function fromProxy(proxy: PoseProxy, target: AircraftPose) {
  target.position[0] = proxy.px;
  target.position[1] = proxy.py;
  target.position[2] = proxy.pz;
  target.rotation[0] = proxy.rx;
  target.rotation[1] = proxy.ry;
  target.rotation[2] = proxy.rz;
  target.scale = proxy.scale;
  target.cameraPosition[0] = proxy.cx;
  target.cameraPosition[1] = proxy.cy;
  target.cameraPosition[2] = proxy.cz;
  target.cameraTarget[0] = proxy.tx;
  target.cameraTarget[1] = proxy.ty;
  target.cameraTarget[2] = proxy.tz;
  target.fov = proxy.fov;
  return target;
}

function scrollEdge(element: HTMLElement, token: string) {
  const rect = element.getBoundingClientRect();
  const top = rect.top + window.scrollY;
  const [triggerEdge, viewportEdge] = token.split(" ");
  const triggerPoint =
    triggerEdge === "top" ? top : triggerEdge === "center" ? top + rect.height / 2 : top + rect.height;
  const viewportPoint = viewportEdge === "top" ? 0 : viewportEdge === "center" ? window.innerHeight / 2 : window.innerHeight;
  return triggerPoint - viewportPoint;
}

function mountFlight(chapters: FlightChapter[], pinScreens: number) {
  const opening = chapters[0]?.beats[0]?.pose;
  if (!opening) return () => {};

  const proxy = toProxy(opening);
  const pose = clonePose(opening);
  const publish = () => setAircraftPose(fromProxy(proxy, pose));
  const timeline = gsap.timeline({ paused: true, onUpdate: publish });
  const playhead = { t: 0 };
  let built = false;

  const placeBeat = (start: number, span: number, from: FlightBeat, to: FlightBeat) => {
    timeline.to(
      proxy,
      {
        ...toProxy(to.pose),
        duration: Math.max((to.at - from.at) * span, 0.001),
        ease: to.ease ?? "power1.inOut",
      },
      start + from.at * span,
    );
  };

  const rebuild = () => {
    built = false;
    timeline.clear();
    timeline.set(proxy, toProxy(opening), 0);
    chapters.forEach((chapter) => {
      const element = resolveChapterElement(chapter.selector, chapter.useParentSection);
      if (!element || chapter.beats.length < 2) return;
      const start =
        chapter.id === "hero"
          ? scrollEdge(element, "top top") + window.innerHeight * introScrollScreens
          : scrollEdge(element, chapter.start);
      const end =
        chapter.id === "hero"
          ? start + window.innerHeight * pinScreens
          : Math.max(scrollEdge(element, chapter.end), start + 1);
      const span = end - start;
      if (["takeoff", "cruise", "landing"].includes(chapter.id)) {
        // Prepare the next scene while its canvas is fading in, not at its first visible frame.
        const lead = window.innerHeight * 0.18;
        timeline.to(proxy, { ...toProxy(chapter.beats[0].pose), duration: lead, ease: "sine.inOut" }, Math.max(0, start - lead));
      }
      for (let index = 1; index < chapter.beats.length; index += 1) {
        placeBeat(start, span, chapter.beats[index - 1], chapter.beats[index]);
      }
    });
    const max = Math.max(ScrollTrigger.maxScroll(window), 1);
    if (timeline.duration() < max) timeline.set({}, {}, max);
    timeline.time(Math.min(window.scrollY, timeline.duration()));
    publish();
    built = true;
  };

  rebuild();

  ScrollTrigger.getById("aircraft-flight")?.kill();
  const trigger = ScrollTrigger.create({
    id: "aircraft-flight",
    animation: gsap.to(playhead, {
      t: 1,
      ease: "none",
      onUpdate: () => {
        if (!built) return;
        const max = Math.max(ScrollTrigger.maxScroll(window), 1);
        timeline.time(Math.min(playhead.t * max, timeline.duration()));
      },
    }),
    start: 0,
    end: "max",
    scrub: 0.5,
    invalidateOnRefresh: true,
  });

  const onRefresh = () => rebuild();
  ScrollTrigger.addEventListener("refresh", onRefresh);
  requestAnimationFrame(() => ScrollTrigger.refresh());

  return () => {
    built = false;
    ScrollTrigger.removeEventListener("refresh", onRefresh);
    trigger.kill();
    timeline.kill();
    gsap.killTweensOf(playhead);
  };
}

export function useAircraftScroll(enabled: boolean) {
  useGSAP(() => {
    if (!enabled) return;

    const motion = gsap.matchMedia();
    motion.add("(min-width: 1024px)", () => mountFlight(desktopFlight, heroPinScreens.desktop));
    motion.add("(min-width: 768px) and (max-width: 1023px)", () => mountFlight(tabletFlight, heroPinScreens.tablet));
    motion.add("(max-width: 767px)", () => mountFlight(mobileFlight, heroPinScreens.mobile));

    return () => motion.revert();
  }, [enabled]);
}
