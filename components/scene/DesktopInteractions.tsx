"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */

import { useThree, useFrame } from "@react-three/fiber";
import { useEffect } from "react";
import * as THREE from "three";
import { useStore } from "@/store/useStore";

export default function DesktopInteractions() {
  const { camera, raycaster, scene } = useThree();
  const { 
    heldObjectIdLeft, 
    setHeldObjectIdLeft,
    setInteractionState,
    controlMode,
    vrSessionActive
  } = useStore();

  useEffect(() => {
    if (controlMode !== "keyboard" || vrSessionActive) return;

    const handleClick = (e: MouseEvent) => {
      if (!document.pointerLockElement) return;

      if (e.button === 0) { // Left Click - Pickup
        if (heldObjectIdLeft) return;

        raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
        const intersects = raycaster.intersectObjects(scene.children, true);
        
        const interactable = intersects.find(i => {
          let curr: THREE.Object3D | null = i.object;
          while (curr) {
            if (curr.userData?.interactable) return true;
            curr = curr.parent;
          }
          return false;
        });

        if (interactable && interactable.distance < 3.5) {
          let curr: THREE.Object3D | null = interactable.object;
          while (curr && !curr.userData?.interactable) curr = curr.parent;
          if (curr) {
            setHeldObjectIdLeft(curr.name || curr.uuid);
            setInteractionState("holding");
          }
        }
      } else if (e.button === 2) { // Right Click - Drop
        if (heldObjectIdLeft) {
          setHeldObjectIdLeft(null);
          setInteractionState("idle");
        }
      }
    };

    window.addEventListener("mousedown", handleClick);
    return () => window.removeEventListener("mousedown", handleClick);
  }, [camera, controlMode, raycaster, scene, heldObjectIdLeft, setHeldObjectIdLeft, setInteractionState, vrSessionActive]);

  useFrame(() => {
    if (controlMode !== "keyboard" || vrSessionActive || !heldObjectIdLeft) return;

    const object = scene.getObjectByName(heldObjectIdLeft);
    if (!object) return;

    const rb = (object as any).userData.rigidBody || (object.parent as any)?.userData?.rigidBody;
    if (rb) {
      const targetPos = new THREE.Vector3(0.3, -0.3, -0.6).applyMatrix4(camera.matrixWorld);
      const targetQuat = camera.quaternion;
      
      rb.setNextKinematicTranslation(targetPos);
      rb.setNextKinematicRotation(targetQuat);
    }
  });

  return null;
}
