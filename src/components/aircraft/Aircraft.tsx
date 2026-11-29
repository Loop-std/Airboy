"use client";

import { useGLTF } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import {
  CanvasTexture,
  Euler,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PlaneGeometry,
  Quaternion,
  Vector3,
} from "three";
import { aircraftCalibration } from "./aircraftCalibration";
import { markAircraftReady } from "./aircraftReady";
import { getAircraftPose, subscribeAircraftFrame } from "./aircraftPose";

export const AIRCRAFT_MODEL_URL = "/models/aircraft.glb";

const POSITION_EPSILON = 0.01;
const ROTATION_EPSILON = 0.008;
const SCALE_EPSILON = 0.004;
const DAMPING = 8;

useGLTF.preload(AIRCRAFT_MODEL_URL, false, true);

function softenMaterials(model: Group) {
  model.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    const source = Array.isArray(object.material) ? object.material : [object.material];
    const next = source.map((material) => {
      const copy = material.clone();
      if (copy instanceof MeshPhysicalMaterial && copy.transmission < 0.2) {
        copy.metalness = Math.min(copy.metalness, 0.42);
        copy.roughness = Math.max(copy.roughness, 0.4);
        copy.envMapIntensity = 0.5;
        copy.clearcoat = Math.min(copy.clearcoat, 0.25);
      } else if (copy instanceof MeshPhysicalMaterial) {
        copy.roughness = Math.max(copy.roughness, 0.08);
        copy.envMapIntensity = 0.45;
      }
      return copy;
    });
    object.material = next.length === 1 ? next[0] : next;
    object.castShadow = false;
    object.receiveShadow = false;
  });
}

function createShadow() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (!context) return null;
  const gradient = context.createRadialGradient(64, 64, 6, 64, 64, 62);
  gradient.addColorStop(0, "rgba(23, 50, 56, 0.38)");
  gradient.addColorStop(1, "rgba(23, 50, 56, 0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  const texture = new CanvasTexture(canvas);
  const material = new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, toneMapped: false });
  const shadow = new Mesh(new PlaneGeometry(8.5, 8.5), material);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -1.25;
  shadow.renderOrder = -1;
  return shadow;
}

export function Aircraft() {
  const { scene } = useGLTF(AIRCRAFT_MODEL_URL, false, true);
  const motion = useRef<Group>(null);
  const invalidate = useThree((state) => state.invalidate);
  const model = useMemo(() => {
    const clone = scene.clone(true);
    softenMaterials(clone);
    return clone;
  }, [scene]);
  const shadow = useMemo(() => createShadow(), []);
  const currentPosition = useRef(new Vector3());
  const currentQuaternion = useRef(new Quaternion());
  const targetPosition = useRef(new Vector3());
  const targetQuaternion = useRef(new Quaternion());
  const currentScale = useRef(1);
  const euler = useRef(new Euler());
  const settled = useRef(true);
  const ready = useRef(false);

  useLayoutEffect(() => {
    const pose = getAircraftPose();
    currentPosition.current.set(pose.position[0], pose.position[1], pose.position[2]);
    euler.current.set(pose.rotation[0], pose.rotation[1], pose.rotation[2], "YXZ");
    currentQuaternion.current.setFromEuler(euler.current);
    currentScale.current = pose.scale;
    ready.current = true;
    settled.current = false;
    invalidate();
    markAircraftReady();
    const unsubscribe = subscribeAircraftFrame(() => {
      settled.current = false;
      invalidate();
    });
    return () => {
      unsubscribe();
      model.traverse((object) => {
        if (!(object instanceof Mesh)) return;
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => material.dispose());
      });
      if (shadow) {
        shadow.geometry.dispose();
        const material = shadow.material;
        if (!Array.isArray(material)) {
          material.map?.dispose();
          material.dispose();
        }
      }
    };
  }, [invalidate, model, shadow]);

  useFrame((_, delta) => {
    const group = motion.current;
    if (!group || !ready.current) return;

    const pose = getAircraftPose();
    const step = 1 - Math.exp(-DAMPING * Math.min(delta, 0.05));
    targetPosition.current.set(pose.position[0], pose.position[1], pose.position[2]);
    euler.current.set(pose.rotation[0], pose.rotation[1], pose.rotation[2], "YXZ");
    targetQuaternion.current.setFromEuler(euler.current);

    currentPosition.current.lerp(targetPosition.current, step);
    currentQuaternion.current.slerp(targetQuaternion.current, step);
    currentScale.current = MathUtils.lerp(currentScale.current, pose.scale, step);

    const moving =
      currentPosition.current.distanceTo(targetPosition.current) > POSITION_EPSILON ||
      currentQuaternion.current.angleTo(targetQuaternion.current) > ROTATION_EPSILON ||
      Math.abs(currentScale.current - pose.scale) > SCALE_EPSILON;

    if (!moving) {
      currentPosition.current.copy(targetPosition.current);
      currentQuaternion.current.copy(targetQuaternion.current);
      currentScale.current = pose.scale;
    }

    group.position.copy(currentPosition.current);
    group.quaternion.copy(currentQuaternion.current);
    group.scale.setScalar(currentScale.current);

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

  const [pivotX, pivotY, pivotZ] = aircraftCalibration.pivot;

  return (
    <group ref={motion}>
      {shadow ? <primitive object={shadow} /> : null}
      <group rotation={[0, aircraftCalibration.correctionYaw, 0]}>
        <primitive object={model} position={[-pivotX, -pivotY, -pivotZ]} />
      </group>
    </group>
  );
}
