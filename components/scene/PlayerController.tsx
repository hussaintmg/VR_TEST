/* eslint-disable react-hooks/immutability */
"use client";

import { useRef, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { PointerLockControls } from "@react-three/drei";
import * as THREE from "three";
import { usePlayerControls } from "@/hooks/usePlayerControls";
import { useStore } from "@/store/useStore";

const MOVE_SPEED = 4;
const SPRINT_MULTIPLIER = 1.8;
const PLAYER_HEIGHT = 1.65;
const BOB_SPEED = 8;
const BOB_AMOUNT = 0.025;

export default function PlayerController() {
  const { camera } = useThree();
  const controls = usePlayerControls();
  const bobTime = useRef(0);
  const isMoving = useRef(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const lockRef = useRef<any>(null);
  const { controlMode } = useStore();



  useEffect(() => {
    camera.position.set(0, PLAYER_HEIGHT, 2.5);
  }, [camera]);

  useFrame((_, delta) => {
    if (!lockRef.current?.isLocked) return;

    const keys = controls.current;
    const speed =
      (keys.sprint ? MOVE_SPEED * SPRINT_MULTIPLIER : MOVE_SPEED) * delta;

    const dir = new THREE.Vector3();
    const forward = new THREE.Vector3();
    const right = new THREE.Vector3();

    camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();

    right.crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

    if (keys.forward) dir.add(forward);
    if (keys.backward) dir.sub(forward);
    if (keys.right) dir.add(right);
    if (keys.left) dir.sub(right);

    isMoving.current = dir.lengthSq() > 0;

    if (isMoving.current) {
      dir.normalize();
      camera.position.addScaledVector(dir, speed);
    }

    // Clamp to room bounds
    camera.position.x = THREE.MathUtils.clamp(camera.position.x, -6.5, 6.5);
    camera.position.z = THREE.MathUtils.clamp(camera.position.z, -4.5, 4.5);

    // Head bob
    if (isMoving.current) {
      bobTime.current += delta * BOB_SPEED;
      const bobY = Math.sin(bobTime.current) * BOB_AMOUNT;
      // const bobX = Math.cos(bobTime.current * 0.5) * BOB_AMOUNT * 0.5
      camera.position.y = PLAYER_HEIGHT + bobY;
    } else {
      camera.position.y = THREE.MathUtils.lerp(
        camera.position.y,
        PLAYER_HEIGHT,
        0.1,
      );
    }
  });

  if (controlMode !== "keyboard") return null;

  return <PointerLockControls ref={lockRef} makeDefault />;
}
