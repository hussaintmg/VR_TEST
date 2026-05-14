"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */

import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import { XR, createXRStore } from "@react-three/xr";
import { Environment, Stats } from "@react-three/drei";
import Lighting from "./Lighting";
import Room from "./Room";
import Tables from "./Tables";
import HUD from "./HUD";
import PlayerController from "./PlayerController";
import DesktopInteractions from "./DesktopInteractions";
import { useRouter } from "next/navigation";

// Modular XR Components
import PhysicsWorld from "./xr/PhysicsWorld";
import XRPlayer from "./xr/XRPlayer";
import { CustomHand, CustomController } from "./xr/XRHands";
import HandTracking from "./xr/HandTracking";
import VRInteractions from "./xr/VRInteractions";
import InteractableCup from "./xr/InteractableCup";

// Safely monkey-patch XRFrame.getPose and getJointPose to ignore the broken WebXR API Emulator extension
if (typeof window !== "undefined") {
  const patchXR = () => {
    const XRFrame = (window as any).XRFrame;
    if (XRFrame && XRFrame.prototype && !XRFrame.prototype.__patchedByNexus) {
      const originalGetPose = XRFrame.prototype.getPose;
      if (originalGetPose) {
        XRFrame.prototype.getPose = function (this: any, ...args: any[]) {
          try {
            return originalGetPose.apply(this, args);
          } catch (e: any) {
            // Fix for the Emulator extension bug: coordinateSystem._transformBasePoseMatrix is not a function
            if (e?.message?.includes("_transformBasePoseMatrix") || e?.message?.includes("coordinateSystem")) {
              return null;
            }
            throw e;
          }
        };
      }

      const originalGetJointPose = XRFrame.prototype.getJointPose;
      if (originalGetJointPose) {
        XRFrame.prototype.getJointPose = function (this: any, ...args: any[]) {
          try {
            return originalGetJointPose.apply(this, args);
          } catch (e: any) {
            if (e?.message?.includes("transform")) {
              return null;
            }
            throw e;
          }
        };
      }
      XRFrame.prototype.__patchedByNexus = true;
    }
  };
  patchXR();
}

// create XR store for v6 API with full hand tracking support
const store = createXRStore({
  controller: CustomController,
  hand: CustomHand,
});

export default function SceneWrapper() {
  const router = useRouter();

  return (
    <div style={{ width: "100vw", height: "100vh", background: "#020408", position: "relative" }}>
      <Canvas
        shadows
        camera={{ fov: 75, near: 0.01, far: 100 }}
        gl={{ antialias: true, toneMapping: 3 }}
        style={{ width: "100%", height: "100%" }}
      >
        <XR store={store}>
          <Suspense fallback={null}>
            <PhysicsWorld>
              
              <Lighting />
              <Room />
              <Tables />
              <InteractableCup />
              
              <PlayerController />
              <DesktopInteractions />
              <XRPlayer />
              <HandTracking />
              <VRInteractions />
            </PhysicsWorld>

            <Environment preset="apartment" background={false} />
            <fog attach="fog" args={["#080c14", 8, 22]} />
          </Suspense>
        </XR>
        {process.env.NODE_ENV === "development" && <Stats />}
      </Canvas>

      <HUD />

      {/* Control Buttons */}
      <div style={{ position: "absolute", top: "50px", left: "20px", display: "flex", gap: "10px", zIndex: 1000 }}>
        <button
          onClick={() => router.push("/")}
          style={{
            padding: "10px 20px",
            borderRadius: "8px",
            border: "1px solid rgba(0, 245, 255, 0.5)",
            background: "rgba(0, 0, 0, 0.5)",
            color: "#00f5ff",
            cursor: "pointer",
            backdropFilter: "blur(4px)",
            fontFamily: "Orbitron, sans-serif",
            fontSize: "12px"
          }}
        >
          BACK
        </button>

        <button
          onClick={() => store.enterVR()}
          style={{
            padding: "10px 20px",
            borderRadius: "8px",
            border: "1px solid rgba(139, 0, 255, 0.5)",
            background: "rgba(0, 0, 0, 0.5)",
            color: "#8b00ff",
            cursor: "pointer",
            backdropFilter: "blur(4px)",
            fontFamily: "Orbitron, sans-serif",
            fontSize: "12px",
            boxShadow: "0 0 15px rgba(139, 0, 255, 0.3)"
          }}
        >
          ENTER VR
        </button>
      </div>
    </div>
  );
}
