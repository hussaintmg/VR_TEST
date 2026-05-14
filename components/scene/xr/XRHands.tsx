"use client";

import { XRSpace, XRHandModel, XRControllerModel, useXRInputSourceStateContext } from "@react-three/xr";
import LaserPointer from "./LaserPointer";
import { useStore } from "@/store/useStore";

export function CustomHand() {
  const inputSourceState = useXRInputSourceStateContext("hand");
  const side = inputSourceState?.inputSource?.handedness;
  const { heldObjectIdLeft, heldObjectIdRight } = useStore();
  
  const isHolding = side === 'left' ? !!heldObjectIdLeft : !!heldObjectIdRight;

  return (
    <>
      <XRHandModel />
      <XRSpace space="target-ray-space">
        <LaserPointer active={!isHolding} color={side === 'left' ? "#00f5ff" : "#8b00ff"} />
      </XRSpace>
    </>
  );
}

export function CustomController() {
  const inputSourceState = useXRInputSourceStateContext("controller");
  const side = inputSourceState?.inputSource?.handedness;
  const { heldObjectIdLeft, heldObjectIdRight } = useStore();

  const isHolding = side === 'left' ? !!heldObjectIdLeft : !!heldObjectIdRight;

  return (
    <>
      <XRControllerModel />
      <XRSpace space="target-ray-space">
        <LaserPointer active={!isHolding} color={side === 'left' ? "#00f5ff" : "#8b00ff"} />
      </XRSpace>
    </>
  );
}
