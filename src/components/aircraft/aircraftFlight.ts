import type { AircraftChapterId } from "./aircraftChapters";
import { clonePose, type AircraftPose } from "./aircraftPose";

export type FlightBeat = {
  /** 0–1 progress through the section. The first beat is the handoff from the previous section. */
  at: number;
  pose: AircraftPose;
  ease?: string;
};

export type FlightChapter = {
  id: AircraftChapterId;
  selector: string;
  useParentSection: boolean;
  start: string;
  end: string;
  beats: FlightBeat[];
};

/**
 * One continuous flight, keyed to the existing sections.
 * The reference film arrives in three-quarter, turns nose-on, banks into profile,
 * climbs to a plan view, then leaves along the bottom. Those beats are placed on
 * the sections that already exist, in page order.
 *
 * With the camera on -Z, negative X is screen-right. Yaw 0 looks nose-on.
 * Negative yaw turns the nose toward the right-hand photographs.
 */
const heroIntro: AircraftPose = {
  position: [-1.58, 0.42, 0.15],
  rotation: [0.06, 0.36, -0.03],
  scale: 0.36,
  cameraPosition: [0.05, 0.22, -9.4],
  cameraTarget: [-0.28, 0.12, 0.04],
  fov: 25,
};

/** Scroll screens the cabin window takes before the hero is uncovered. */
export const introScrollScreens = 1.05;

/** Scroll screens the hero stays pinned after the window. The flight timeline uses the same distances. */
export const heroPinScreens = {
  desktop: 1.85,
  tablet: 1.25,
  mobile: 0.95,
} as const;

const heroApproach: AircraftPose = {
  position: [-1.32, 0.28, 0.2],
  rotation: [0.05, 0.3, -0.045],
  scale: 0.44,
  cameraPosition: [0.06, 0.16, -7.6],
  cameraTarget: [-0.32, 0.08, 0.05],
  fov: 23,
};

const heroReveal: AircraftPose = {
  position: [-0.48, 0.04, 0.34],
  rotation: [0.045, 0.14, -0.03],
  scale: 0.58,
  cameraPosition: [0.1, 0.06, -6.05],
  cameraTarget: [-0.1, 0, 0.1],
  fov: 21,
};

const heroToNose: AircraftPose = {
  position: [-0.35, -0.2, 0.28],
  rotation: [0.03, 0.1, -0.02],
  scale: 0.34,
  cameraPosition: [0, 0.2, -10.4],
  cameraTarget: [-0.06, -0.02, 0.08],
  fov: 25,
};

const aboutNose: AircraftPose = {
  position: [0.85, -0.05, 0.35],
  rotation: [0.02, 0.02, 0],
  scale: 0.34,
  cameraPosition: [0.1, 0.22, -10.2],
  cameraTarget: [0.18, 0, 0.08],
  fov: 24,
};

const aboutBank: AircraftPose = {
  position: [-1.05, -0.15, 0.08],
  rotation: [0.1, -1.32, -0.26],
  scale: 0.4,
  cameraPosition: [0.08, 0.42, -11],
  cameraTarget: [-0.22, -0.06, 0],
  fov: 26,
};

const roadmapCruise: AircraftPose = {
  position: [-1.22, 0.02, 0.02],
  rotation: [0.08, -1.4, -0.16],
  scale: 0.4,
  cameraPosition: [0.04, 0.48, -11.2],
  cameraTarget: [-0.32, -0.02, 0],
  fov: 26,
};

const roadmapLate: AircraftPose = {
  position: [-1.1, -0.12, 0],
  rotation: [0.06, -1.22, -0.3],
  scale: 0.38,
  cameraPosition: [0, 0.36, -11.4],
  cameraTarget: [-0.28, -0.12, 0],
  fov: 26,
};

const roadmapLift: AircraftPose = {
  position: [-0.35, 0.25, 0.05],
  rotation: [0.08, -0.55, -0.1],
  scale: 0.34,
  cameraPosition: [0.15, 1.6, -9.6],
  cameraTarget: [-0.08, 0.15, 0],
  fov: 28,
};

const overhead: AircraftPose = {
  position: [0.2, 0.15, 0],
  rotation: [0.02, 0.12, 0.03],
  scale: 0.3,
  cameraPosition: [0.25, 8.1, 2.5],
  cameraTarget: [0.2, 0.1, -0.25],
  fov: 30,
};

const overheadExit: AircraftPose = {
  position: [-0.7, 0.35, 0.08],
  rotation: [0.04, 0.04, 0.02],
  scale: 0.28,
  cameraPosition: [-0.15, 7.2, 2.3],
  cameraTarget: [-0.55, 0.25, 0],
  fov: 32,
};

const alliancesExit: AircraftPose = {
  position: [-1.15, -1.45, 0.15],
  rotation: [0.16, -0.42, -0.06],
  scale: 0.26,
  cameraPosition: [0, 0.7, -12.2],
  cameraTarget: [-0.28, -0.35, 0.04],
  fov: 28,
};

const contactLow: AircraftPose = {
  position: [0.35, -4.6, 0.35],
  rotation: [0.12, -0.28, -0.03],
  scale: 0.22,
  cameraPosition: [0, 0.55, -13.2],
  cameraTarget: [0.08, -1.15, 0.08],
  fov: 28,
};

const footerExit: AircraftPose = {
  position: [0.15, -7.1, 0.5],
  rotation: [0.06, -0.16, 0],
  scale: 0.16,
  cameraPosition: [0, 0.95, -14.5],
  cameraTarget: [0.04, -1.7, 0.12],
  fov: 30,
};

// Reuse the hero GLB and camera rig for all three flight sequences.
const scenePose = (x: number, y: number, yaw: number, pitch: number, scale: number, roll = 0): AircraftPose => ({
  position: [x, y, 0.1], rotation: [pitch, yaw, roll], scale,
  cameraPosition: [0, 0.12, -12], cameraTarget: [0, 0, 0], fov: 32,
});
// Camera faces +Z; positive world X is screen-left. Positive yaw
// turns the calibrated -Z nose toward screen-right.
const takeoffStart = scenePose(3.1, -0.95, 1.57, 0, 0.25);
const takeoffEnd = scenePose(-3.5, 1.65, 1.65, 0.12, 0.25);
const cruiseStart = scenePose(2.8, 0.35, 1.15, 0.04, 0.28);
const cruiseEnd = scenePose(-3.2, 0.85, 1.65, 0.04, 0.28);
const landingStart = scenePose(-3.3, 1.65, -1.57, -0.08, 0.25);
const landingEnd = scenePose(3.2, -0.95, -1.57, 0, 0.25);

const chapterMeta: Array<Omit<FlightChapter, "beats">> = [
  { id: "hero", selector: "#top", useParentSection: false, start: "top top", end: "bottom center" },
  { id: "takeoff", selector: "#flight-takeoff", useParentSection: false, start: "top top", end: "bottom bottom" },
  { id: "about", selector: "#about", useParentSection: false, start: "top center", end: "bottom center" },
  { id: "roadmap", selector: "#resources", useParentSection: false, start: "top center", end: "bottom center" },
  { id: "cruise", selector: "#flight-cruise", useParentSection: false, start: "top top", end: "bottom bottom" },
  { id: "statistics", selector: "#published-figures", useParentSection: true, start: "top center", end: "bottom center" },
  { id: "alliances", selector: "#alliances-title", useParentSection: true, start: "top center", end: "bottom center" },
  { id: "landing", selector: "#flight-landing", useParentSection: false, start: "top top", end: "bottom bottom" },
  { id: "contact", selector: "#contact", useParentSection: false, start: "top center", end: "bottom center" },
  { id: "footer", selector: "footer.site-footer", useParentSection: false, start: "top center", end: "bottom bottom" },
];

const desktopBeats: Record<AircraftChapterId, FlightBeat[]> = {
  hero: [
    { at: 0, pose: heroIntro },
    { at: 0.34, pose: heroApproach, ease: "power2.inOut" },
    { at: 0.7, pose: heroReveal, ease: "power2.in" },
    { at: 1, pose: heroToNose, ease: "power2.inOut" },
  ],
  takeoff: [
    { at: 0, pose: takeoffStart },
    { at: 0.20, pose: scenePose(2.55, -0.95, 1.57, 0, 0.25), ease: "power1.in" },
    { at: 0.40, pose: scenePose(0.9, -0.95, 1.57, 0, 0.25), ease: "none" },
    { at: 0.52, pose: scenePose(-0.1, -0.72, 1.57, 0.16, 0.25), ease: "none" },
    { at: 0.76, pose: scenePose(-1.8, 0.55, 1.65, 0.20, 0.25), ease: "none" },
    { at: 1, pose: takeoffEnd, ease: "none" },
  ],
  about: [
    { at: 0, pose: takeoffEnd },
    { at: 0.42, pose: aboutNose, ease: "power1.inOut" },
    { at: 1, pose: aboutBank, ease: "power2.inOut" },
  ],
  roadmap: [
    { at: 0, pose: aboutBank },
    { at: 0.3, pose: roadmapCruise, ease: "power1.inOut" },
    { at: 0.68, pose: roadmapLate, ease: "power1.inOut" },
    { at: 1, pose: roadmapLift, ease: "power2.inOut" },
  ],
  cruise: [
    { at: 0, pose: cruiseStart },
    { at: 0.16, pose: scenePose(1.7, 0.85, 1.25, 0.08, 0.31, -0.18), ease: "none" },
    { at: 0.34, pose: scenePose(0.65, 1.1, 0.65, 0.04, 0.34, -0.30), ease: "sine.inOut" },
    { at: 0.52, pose: scenePose(0.1, 0.35, 1.15, -0.06, 0.38, 0.22), ease: "sine.inOut" },
    { at: 0.72, pose: scenePose(-1.05, 0.15, 1.85, 0.02, 0.34, 0.28), ease: "sine.inOut" },
    { at: 0.88, pose: scenePose(-2.15, 0.65, 1.65, 0.10, 0.30, -0.12), ease: "none" },
    { at: 1, pose: cruiseEnd, ease: "none" },
  ],
  statistics: [
    { at: 0, pose: cruiseEnd },
    { at: 0.58, pose: overhead, ease: "power2.inOut" },
    { at: 1, pose: overheadExit, ease: "power1.inOut" },
  ],
  alliances: [
    { at: 0, pose: overheadExit },
    { at: 1, pose: alliancesExit, ease: "power2.inOut" },
  ],
  landing: [
    { at: 0, pose: landingStart },
    { at: 0.30, pose: scenePose(-1.9, 0.65, -1.57, -0.08, 0.25), ease: "none" },
    { at: 0.50, pose: scenePose(-0.65, -0.65, -1.57, 0.08, 0.25), ease: "none" },
    { at: 0.65, pose: scenePose(0.65, -0.95, -1.57, 0.06, 0.25), ease: "none" },
    { at: 0.80, pose: scenePose(2.0, -0.95, -1.57, 0, 0.25), ease: "none" },
    { at: 1, pose: landingEnd, ease: "power2.out" },
  ],
  contact: [
    { at: 0, pose: landingEnd },
    { at: 1, pose: contactLow, ease: "power1.inOut" },
  ],
  footer: [
    { at: 0, pose: contactLow },
    { at: 1, pose: footerExit, ease: "power1.in" },
  ],
};

type AdaptOptions = { scale: number; distance: number; x: number; fov?: number; lift?: number };

function adaptPose(source: AircraftPose, options: AdaptOptions, drop = 0): AircraftPose {
  const lift = source.cameraPosition[1] > 2.5 ? (options.lift ?? 1) : 1;
  return {
    position: [source.position[0] * options.x, source.position[1] * 0.85 - drop, source.position[2] * 0.8],
    rotation: [...source.rotation],
    scale: source.scale * options.scale,
    cameraPosition: [
      source.cameraPosition[0] * options.x,
      source.cameraPosition[1] * lift,
      source.cameraPosition[2] * options.distance,
    ],
    cameraTarget: [source.cameraTarget[0] * options.x, source.cameraTarget[1] * 0.8 * lift, source.cameraTarget[2]],
    fov: source.fov + (options.fov ?? 0),
  };
}

function adaptBeats(beats: FlightBeat[], options: AdaptOptions, dropAt: (beat: FlightBeat, index: number) => number) {
  return beats.map((beat, index) => ({
    at: beat.at,
    ease: beat.ease,
    pose: adaptPose(beat.pose, options, dropAt(beat, index)),
  }));
}

const tabletOptions: AdaptOptions = { scale: 0.78, distance: 1.7, x: 0.62, fov: 1, lift: 0.55 };
const mobileOptions: AdaptOptions = { scale: 0.7, distance: 2.15, x: 0.42, fov: 2, lift: 0.4 };

function responsiveDrop(id: AircraftChapterId, index: number, hero: number, about: number) {
  if (id === "hero" || (id === "about" && index === 0)) return hero;
  if (id === "about") return about;
  return 0;
}

function flightFor(options: AdaptOptions, heroDrop: number, aboutDrop: number): FlightChapter[] {
  return chapterMeta.map((meta) => ({
    ...meta,
    beats: adaptBeats(desktopBeats[meta.id], options, (_beat, index) =>
      responsiveDrop(meta.id, index, heroDrop, aboutDrop),
    ).map((beat) => ({ ...beat, pose: clonePose(beat.pose) })),
  }));
}

/** Phones skip the mid-chapter beats and the overhead camera climb. */
function simplifyFlight(chapters: FlightChapter[]): FlightChapter[] {
  return chapters.map((chapter) => {
    const cinematic = ["takeoff", "cruise", "landing"].includes(chapter.id);
    const beats = cinematic ? chapter.beats :
      chapter.id === "hero" && chapter.beats.length > 2
        ? [chapter.beats[0], chapter.beats[chapter.beats.length - 2], chapter.beats[chapter.beats.length - 1]]
        : chapter.beats.length > 2
          ? [chapter.beats[0], chapter.beats[chapter.beats.length - 1]]
          : chapter.beats;
    return {
      ...chapter,
      beats: beats.map((beat, index) => {
        const pose = clonePose(beat.pose);
        if (chapter.id === "hero" && index === 1 && beats.length === 3) {
          pose.cameraPosition[2] *= 0.78;
          pose.scale = Math.min(pose.scale * 1.18, 0.46);
        }
        if (pose.cameraPosition[1] > 2.4) {
          pose.position = [Math.min(pose.position[0], 0.15), -0.6, 0.05];
          pose.rotation = [0.06, -0.38, -0.04];
          pose.scale = Math.min(pose.scale, 0.2);
          pose.cameraPosition = [0, 0.32, pose.cameraPosition[2]];
          pose.cameraTarget = [0, -0.08, 0];
        } else {
          pose.cameraPosition = [pose.cameraPosition[0], Math.min(pose.cameraPosition[1], 1.25), pose.cameraPosition[2]];
          pose.cameraTarget = [pose.cameraTarget[0], Math.min(pose.cameraTarget[1], 0.4), pose.cameraTarget[2]];
        }
        const at = cinematic ? beat.at : beats.length <= 1 ? 0 : index === 0 ? 0 : index === beats.length - 1 ? 1 : 0.62;
        return { at, ease: beat.ease, pose };
      }),
    };
  });
}

export const heroOpeningPose = clonePose(heroIntro);
export const desktopFlight = flightFor({ scale: 1, distance: 1, x: 1 }, 0, 0);
export const tabletFlight = flightFor(tabletOptions, 1.05, 0.3);
export const mobileFlight = simplifyFlight(flightFor(mobileOptions, 1.45, 0.45));
