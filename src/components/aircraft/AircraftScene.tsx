"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useRef } from "react";
import { MathUtils, PerspectiveCamera, Vector3 } from "three";
import { Aircraft } from "./Aircraft";
import { getAircraftPose, subscribeAircraftFrame } from "./aircraftPose";

const DAMPING = 8;

function ScrollCamera() {
  // useThree returns the live store; we grab `get` so we can imperatively access
  // the camera inside effects and frame loops without taking it as a reactive
  // value — this avoids the react-hooks/immutability lint rule which flags
  // mutations of values returned directly from hooks.
  const get = useThree((state) => state.get);
  const invalidate = useThree((state) => state.invalidate);
  const currentPosition = useRef(new Vector3());
  const currentTarget = useRef(new Vector3());
  const targetPosition = useRef(new Vector3());
  const targetLook = useRef(new Vector3());
  const currentFov = useRef(32);
  const settled = useRef(true);

  useLayoutEffect(() => {
    const camera = get().camera;
    if (!(camera instanceof PerspectiveCamera)) return;
    const pose = getAircraftPose();
    currentPosition.current.set(...pose.cameraPosition);
    currentTarget.current.set(...pose.cameraTarget);
    currentFov.current = pose.fov;
    camera.position.copy(currentPosition.current);
    camera.lookAt(currentTarget.current);
    camera.fov = pose.fov;
    camera.near = 0.1;
    camera.far = 280;
    camera.updateProjectionMatrix();
    settled.current = false;
    invalidate();
    return subscribeAircraftFrame(() => {
      settled.current = false;
      invalidate();
    });
  }, [get, invalidate]);

  useFrame((_, delta) => {
    const camera = get().camera;
    if (!(camera instanceof PerspectiveCamera)) return;
    const pose = getAircraftPose();
    const step = 1 - Math.exp(-DAMPING * Math.min(delta, 0.05));
    targetPosition.current.set(...pose.cameraPosition);
    targetLook.current.set(...pose.cameraTarget);
    currentPosition.current.lerp(targetPosition.current, step);
    currentTarget.current.lerp(targetLook.current, step);
    currentFov.current = MathUtils.lerp(currentFov.current, pose.fov, step);

    const moving =
      currentPosition.current.distanceTo(targetPosition.current) > 0.02 ||
      currentTarget.current.distanceTo(targetLook.current) > 0.02 ||
      Math.abs(currentFov.current - pose.fov) > 0.05;

    if (!moving) {
      currentPosition.current.copy(targetPosition.current);
      currentTarget.current.copy(targetLook.current);
      currentFov.current = pose.fov;
    }

    camera.position.copy(currentPosition.current);
    camera.lookAt(currentTarget.current);
    if (Math.abs(camera.fov - currentFov.current) > 0.01) {
      camera.fov = currentFov.current;
      camera.updateProjectionMatrix();
    }

    if (moving) {
      settled.current = false;
      invalidate();
      return;
    }
    if (!settled.current) {
      settled.current = true;
      invalidate();
    }
  });

  return null;
}

export function AircraftScene({ lights = "full" }: { lights?: "full" | "lite" }) {
  const lite = lights === "lite";
  return (
    <>
      <ScrollCamera />
      <hemisphereLight args={["#f3f6f8", "#d5ddd8", lite ? 0.85 : 0.55]} />
      <ambientLight intensity={lite ? 0.55 : 0.35} />
      <directionalLight position={[6, 8, -5]} intensity={lite ? 1.7 : 1.55} color="#fff8f1" />
      <directionalLight position={[-5, 2.2, 4]} intensity={lite ? 0.5 : 0.38} color="#d5e3ee" />
      {lite ? null : (
        <Environment resolution={128} environmentIntensity={0.42}>
          <Lightformer intensity={1.6} position={[4, 5, -7]} scale={[9, 5, 1]} color="#f7f8f6" />
          <Lightformer intensity={0.7} position={[-6, 1.5, 3]} scale={[7, 3, 1]} color="#c9d7e2" />
        </Environment>
      )}
      <Aircraft />
    </>
  );
}
