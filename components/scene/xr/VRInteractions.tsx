"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */

import { useFrame, useThree } from "@react-three/fiber";
import { useStore } from "@/store/useStore";
import { useXRInputSourceState } from "@react-three/xr";
import * as THREE from "three";
import { useMemo, useRef } from "react";

const INTERACTION_DISTANCE = 2.0;

export default function VRInteractions() {
  const { scene } = useThree();
  const { 
    heldObjectIdLeft, setHeldObjectIdLeft,
    heldObjectIdRight, setHeldObjectIdRight,
    setHoveredObjectIdLeft, setHoveredObjectIdRight,
    setInteractionState,
    leftHandPinch, rightHandPinch
  } = useStore();

  const leftController = useXRInputSourceState("controller", "left");
  const rightController = useXRInputSourceState("controller", "right");
  const leftHand = useXRInputSourceState("hand", "left");
  const rightHand = useXRInputSourceState("hand", "right");

  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const tempVec = useMemo(() => new THREE.Vector3(), []);
  const tempQuat = useMemo(() => new THREE.Quaternion(), []);
  const tempMatrix = useMemo(() => new THREE.Matrix4(), []);

  // Track buttons to detect transitions
  const leftTriggerPrev = useRef(false);
  const rightTriggerPrev = useRef(false);

  useFrame(() => {
    const processInput = (
      inputSource: any, 
      side: 'left' | 'right', 
      heldId: string | null, 
      setHeldId: (id: string | null) => void,
      setHoveredId: (id: string | null) => void,
      triggerPrev: React.MutableRefObject<boolean>
    ) => {
      if (!inputSource || !inputSource.object) return;

      const controller = inputSource.object as THREE.Object3D;
      const targetRay = controller.children.find(c => c.name === "target-ray-space") || controller;

      // 1. Handle Kinematic Follow if holding something
      if (heldId) {
        const object = scene.getObjectByName(heldId);
        if (object) {
          // Traverse to find group with rigidBody if not on object itself
          let rb = null;
          object.traverseAncestors((a) => { if (a.userData.rigidBody) rb = a.userData.rigidBody; });
          if (!rb) object.traverse((c) => { if (c.userData.rigidBody) rb = c.userData.rigidBody; });
          if (!rb && object.userData.rigidBody) rb = object.userData.rigidBody;
          
          if (rb) {
            tempMatrix.copy(targetRay.matrixWorld);
            tempVec.set(0, 0, -0.05).applyMatrix4(tempMatrix);
            tempQuat.setFromRotationMatrix(tempMatrix);
            
            rb.setNextKinematicTranslation(tempVec);
            rb.setNextKinematicRotation(tempQuat);
          }
        }
      }

      // 2. Raycasting for hover and pickup
      const isHand = !!inputSource.inputSource?.hand;
      const triggerPressed = (inputSource.gamepad?.["xr-standard-trigger"]?.value || 0) > 0.5 || 
                           (isHand && (side === 'left' ? leftHandPinch : rightHandPinch));
      
      const triggerJustPressed = triggerPressed && !triggerPrev.current;
      triggerPrev.current = triggerPressed;

      if (!heldId) {
        tempVec.set(0, 0, -1).applyQuaternion(targetRay.getWorldQuaternion(tempQuat));
        raycaster.set(targetRay.getWorldPosition(new THREE.Vector3()), tempVec);
        
        const intersects = raycaster.intersectObjects(scene.children, true);
        const interactable = intersects.find(i => {
          let curr: THREE.Object3D | null = i.object;
          while (curr) {
            if (curr.userData?.interactable) return true;
            curr = curr.parent;
          }
          return false;
        });

        if (interactable && interactable.distance < INTERACTION_DISTANCE) {
          let curr: THREE.Object3D | null = interactable.object;
          while (curr && !curr.userData?.interactable) curr = curr.parent;
          
          if (curr) {
            const id = curr.name || (curr as any).uuid;
            setHoveredId(id);
            setInteractionState("hovering");

            if (side === 'left' && triggerJustPressed) {
              setHeldId(id);
              setInteractionState("holding");
            }
          }
        } else {
          setHoveredId(null);
        }
      } else {
        // DROP requirement: RIGHT controller trigger
        if (side === 'right' && triggerJustPressed && heldObjectIdLeft) {
          setHeldObjectIdLeft(null);
          setHeldObjectIdRight(null);
          setInteractionState("dropping");
          setTimeout(() => setInteractionState("idle"), 500);
        }
      }
    };

    processInput(leftController || leftHand, 'left', heldObjectIdLeft, setHeldObjectIdLeft, setHoveredObjectIdLeft, leftTriggerPrev);
    processInput(rightController || rightHand, 'right', heldObjectIdRight, setHeldObjectIdRight, setHoveredObjectIdRight, rightTriggerPrev);
  });

  return null;
}
