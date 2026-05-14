"use client";

import { Physics, RigidBody } from "@react-three/rapier";
import { ReactNode } from "react";

interface PhysicsWorldProps {
  children: ReactNode;
}

export default function PhysicsWorld({ children }: PhysicsWorldProps) {
  return (
    <Physics 
      gravity={[0, -9.81, 0]} 
      debug={false}
      timeStep="vary" // Default is 1/60, vary allows more flexibility or we can use 1/60 explicitly
      colliders={false}
    >
      {children}
      
      {/* Invisible Static Floor Collider */}
      <RigidBody type="fixed" colliders="cuboid" name="physics-floor">
        <mesh position={[0, -0.05, 0]} visible={false}>
          <boxGeometry args={[40, 0.1, 40]} />
        </mesh>
      </RigidBody>
    </Physics>
  );
}
