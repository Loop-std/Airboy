"use client";

import { useProgress } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import { SRGBColorSpace } from "three";
import { setAircraftProgress } from "./aircraftReady";
import { AircraftScene } from "./AircraftScene";

export type AircraftQuality = {
  dpr: number;
  antialias: boolean;
  lights: "full" | "lite";
};

export function qualityFor(width: number): AircraftQuality {
  const pixels = window.devicePixelRatio || 1;
  if (width < 768) return { dpr: 1, antialias: false, lights: "lite" };
  if (width < 1024) return { dpr: 1, antialias: true, lights: "lite" };
  return { dpr: Math.min(pixels, 1.5), antialias: true, lights: "full" };
}

export function AircraftCanvas() {
  const [quality, setQuality] = useState<AircraftQuality>(() => qualityFor(window.innerWidth));
  const progress = useProgress((state) => state.progress);

  useEffect(() => {
    setAircraftProgress(progress / 100);
  }, [progress]);

  useEffect(() => {
    const apply = () => setQuality(qualityFor(window.innerWidth));
    apply();
    window.addEventListener("resize", apply);
    return () => window.removeEventListener("resize", apply);
  }, []);

  return (
    <div className="pointer-events-none horizon-aircraft fixed inset-0 z-[1]" aria-hidden="true">
      <Canvas
        key={quality.lights + String(quality.antialias)}
        frameloop="demand"
        dpr={quality.dpr}
        gl={{
          alpha: true,
          antialias: quality.antialias,
          powerPreference: quality.lights === "full" ? "high-performance" : "low-power",
        }}
        style={{ width: "100%", height: "100%", pointerEvents: "none", display: "block" }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
          gl.outputColorSpace = SRGBColorSpace;
        }}
      >
        <Suspense fallback={null}>
          <AircraftScene lights={quality.lights} />
        </Suspense>
      </Canvas>
    </div>
  );
}
