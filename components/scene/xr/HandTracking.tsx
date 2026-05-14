"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */

import { useXRInputSourceState } from "@react-three/xr";
import { useFrame } from "@react-three/fiber";
import { useStore } from "@/store/useStore";

const PINCH_THRESHOLD = 0.02; // 2cm

export default function HandTracking() {
  const leftHand = useXRInputSourceState("hand", "left");
  const rightHand = useXRInputSourceState("hand", "right");
  const { setLeftHandPinch, setRightHandPinch } = useStore();

  useFrame((state, _delta, frame) => {
    if (!frame) return;

    const xrFrame = frame as unknown as { 
      getJointPose: (joint: any, space: any) => any 
    };

    // Detect pinch for left hand
    if (leftHand?.inputSource?.hand) {
      const hand = leftHand.inputSource.hand;
      const thumb = hand.get("thumb-tip");
      const index = hand.get("index-finger-tip");
      
      if (thumb && index) {
        const referenceSpace = state.gl.xr.getReferenceSpace();
        if (referenceSpace) {
          const thumbPose = xrFrame.getJointPose?.(thumb, referenceSpace);
          const indexPose = xrFrame.getJointPose?.(index, referenceSpace);

          if (thumbPose && indexPose) {
            const t = thumbPose.transform.position;
            const i = indexPose.transform.position;
            const dist = Math.sqrt((t.x - i.x)**2 + (t.y - i.y)**2 + (t.z - i.z)**2);
            setLeftHandPinch(dist < PINCH_THRESHOLD);
          }
        }
      }
    }

    // Detect pinch for right hand
    if (rightHand?.inputSource?.hand) {
      const hand = rightHand.inputSource.hand;
      const thumb = hand.get("thumb-tip");
      const index = hand.get("index-finger-tip");
      
      if (thumb && index) {
        const referenceSpace = state.gl.xr.getReferenceSpace();
        if (referenceSpace) {
          const thumbPose = xrFrame.getJointPose?.(thumb, referenceSpace);
          const indexPose = xrFrame.getJointPose?.(index, referenceSpace);

          if (thumbPose && indexPose) {
            const t = thumbPose.transform.position;
            const i = indexPose.transform.position;
            const dist = Math.sqrt((t.x - i.x)**2 + (t.y - i.y)**2 + (t.z - i.z)**2);
            setRightHandPinch(dist < PINCH_THRESHOLD);
          }
        }
      }
    }
  });

  return null;
}
