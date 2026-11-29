export type AircraftPose = {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  fov: number;
};

/** Opening three-quarter. Kept in step with the first hero beat in aircraftFlight.ts. */
export const REST_AIRCRAFT_POSE: AircraftPose = {
  position: [-1.58, 0.42, 0.15],
  rotation: [0.06, 0.36, -0.03],
  scale: 0.36,
  cameraPosition: [0.05, 0.22, -9.4],
  cameraTarget: [-0.28, 0.12, 0.04],
  fov: 25,
};

const pose: AircraftPose = clonePose(REST_AIRCRAFT_POSE);
const listeners = new Set<() => void>();

export function getAircraftPose() {
  return pose;
}

export function subscribeAircraftFrame(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setAircraftPose(next: AircraftPose) {
  copyPose(pose, next);
  listeners.forEach((listener) => listener());
}

export function clonePose(source: AircraftPose): AircraftPose {
  return {
    position: [...source.position],
    rotation: [...source.rotation],
    scale: source.scale,
    cameraPosition: [...source.cameraPosition],
    cameraTarget: [...source.cameraTarget],
    fov: source.fov,
  };
}

function copyPose(target: AircraftPose, source: AircraftPose) {
  target.position[0] = source.position[0];
  target.position[1] = source.position[1];
  target.position[2] = source.position[2];
  target.rotation[0] = source.rotation[0];
  target.rotation[1] = source.rotation[1];
  target.rotation[2] = source.rotation[2];
  target.scale = source.scale;
  target.cameraPosition[0] = source.cameraPosition[0];
  target.cameraPosition[1] = source.cameraPosition[1];
  target.cameraPosition[2] = source.cameraPosition[2];
  target.cameraTarget[0] = source.cameraTarget[0];
  target.cameraTarget[1] = source.cameraTarget[1];
  target.cameraTarget[2] = source.cameraTarget[2];
  target.fov = source.fov;
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function lerpAngle(a: number, b: number, t: number) {
  const delta = Math.atan2(Math.sin(b - a), Math.cos(b - a));
  return a + delta * t;
}

export function blendAircraftPose(from: AircraftPose, to: AircraftPose, t: number, target: AircraftPose = pose) {
  target.position[0] = lerp(from.position[0], to.position[0], t);
  target.position[1] = lerp(from.position[1], to.position[1], t);
  target.position[2] = lerp(from.position[2], to.position[2], t);
  target.rotation[0] = lerpAngle(from.rotation[0], to.rotation[0], t);
  target.rotation[1] = lerpAngle(from.rotation[1], to.rotation[1], t);
  target.rotation[2] = lerpAngle(from.rotation[2], to.rotation[2], t);
  target.scale = lerp(from.scale, to.scale, t);
  target.cameraPosition[0] = lerp(from.cameraPosition[0], to.cameraPosition[0], t);
  target.cameraPosition[1] = lerp(from.cameraPosition[1], to.cameraPosition[1], t);
  target.cameraPosition[2] = lerp(from.cameraPosition[2], to.cameraPosition[2], t);
  target.cameraTarget[0] = lerp(from.cameraTarget[0], to.cameraTarget[0], t);
  target.cameraTarget[1] = lerp(from.cameraTarget[1], to.cameraTarget[1], t);
  target.cameraTarget[2] = lerp(from.cameraTarget[2], to.cameraTarget[2], t);
  target.fov = lerp(from.fov, to.fov, t);
  return target;
}
