"use client";

import { useRef, useState, useEffect } from "react";
import { RigidBody, RapierRigidBody } from "@react-three/rapier";
import * as THREE from "three";
import { useStore } from "@/store/useStore";

export default function InteractableCup() {
  const rigidBodyRef = useRef<RapierRigidBody>(null!);
  const groupRef = useRef<THREE.Group>(null!);
  const [isHovered, setIsHovered] = useState(false);
  const { heldObjectIdLeft, heldObjectIdRight } = useStore();
  
  const isHeld = heldObjectIdLeft === 'cup-1' || heldObjectIdRight === 'cup-1';

  useEffect(() => {
    if (rigidBodyRef.current) {
      rigidBodyRef.current.setBodyType(isHeld ? 2 : 0, true); // 2 = kinematicPosition, 0 = dynamic
    }
  }, [isHeld]);

  // Ensure the rigid body is accessible via the group's userData
  useEffect(() => {
    if (groupRef.current && rigidBodyRef.current) {
      groupRef.current.userData.rigidBody = rigidBodyRef.current;
      groupRef.current.userData.interactable = true;
    }
  }, []);

  return (
    <RigidBody
      ref={rigidBodyRef}
      position={[-2.5, 1, 0]}
      colliders="cuboid"
      name="cup-1"
      canSleep={false}
    >
      <group 
        ref={groupRef}
        onPointerEnter={() => setIsHovered(true)}
        onPointerLeave={() => setIsHovered(false)}
        userData={{ interactable: true, type: 'cup' }}
      >
        <mesh castShadow>
          <cylinderGeometry args={[0.05, 0.04, 0.12, 32]} />
          <meshStandardMaterial 
            color={isHeld ? "#00f5ff" : "#f1dfc5"} 
            roughness={0.2}
          />
        </mesh>
        
        <mesh position={[0.05, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <torusGeometry args={[0.035, 0.008, 16, 32, Math.PI*2]} />
          <meshStandardMaterial color={isHeld ? "#00f5ff" : "#f1dfc5"} roughness={0.2} />
        </mesh>

        {(isHovered || isHeld) && (
          <mesh scale={[1.1, 1.1, 1.1]}>
            <cylinderGeometry args={[0.05, 0.04, 0.12, 32]} />
            <meshBasicMaterial color="#00f5ff" wireframe transparent opacity={0.3} />
          </mesh>
        )}
      </group>
    </RigidBody>
  );
}
