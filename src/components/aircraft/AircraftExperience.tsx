"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useState, type ReactNode } from "react";
import { markAircraftSkipped, subscribeAircraftReady } from "./aircraftReady";
import { useAircraftScroll } from "./useAircraftScroll";

const AircraftCanvas = dynamic(() => import("./AircraftCanvas").then((module) => module.AircraftCanvas), {
  ssr: false,
});

const LOAD_LIMIT_MS = 12000;

type BoundaryProps = { children: ReactNode; onFail: () => void };
type BoundaryState = { failed: boolean };

class AircraftErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { failed: false };

  static getDerivedStateFromError(): BoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error("Aircraft canvas failed", error);
    this.props.onFail();
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

type ExperienceMode = "pending" | "live" | "fallback";

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function lowPowerDevice() {
  const connection = navigator as Navigator & { connection?: { saveData?: boolean } };
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (connection.connection?.saveData) return true;
  return typeof memory === "number" && memory > 0 && memory <= 2;
}

function chooseMode(): ExperienceMode {
  if (!supportsWebGL() || lowPowerDevice()) return "fallback";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "fallback";
  return "live";
}

function AircraftFallback() {
  return (
    <div className="pointer-events-none absolute top-[22vh] right-[5vw] z-[1] hidden w-[min(34vw,26rem)] lg:block" aria-hidden="true">
      <img src="/media/addon-04-flight-school.jpg" alt="" className="aspect-[4/5] w-full object-cover" />
    </div>
  );
}

export function AircraftExperience() {
  const [mode, setMode] = useState<ExperienceMode>("pending");

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setMode(chooseMode());
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (mode !== "live") return;
    let settled = false;
    const stop = subscribeAircraftReady(() => {
      settled = true;
    });
    const timer = window.setTimeout(() => {
      if (!settled) setMode("fallback");
    }, LOAD_LIMIT_MS);
    return () => {
      stop();
      window.clearTimeout(timer);
    };
  }, [mode]);

  useEffect(() => {
    if (mode === "fallback") markAircraftSkipped();
  }, [mode]);

  useAircraftScroll(mode === "live");

  if (mode === "pending") return null;
  if (mode === "fallback") return <AircraftFallback />;

  return (
    <AircraftErrorBoundary onFail={() => setMode("fallback")}>
      <AircraftCanvas />
    </AircraftErrorBoundary>
  );
}
