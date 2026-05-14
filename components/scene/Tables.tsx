"use client";

import { RigidBody } from "@react-three/rapier";
import * as THREE from "three";

interface TableProps {
  position: [number, number, number];
  isTarget?: boolean;
}

function Table({ position, isTarget }: TableProps) {
  const legColor = new THREE.Color(0.25, 0.15, 0.08);

  return (
    <RigidBody type="fixed" colliders="cuboid">
      <group position={position}>
        {/* Tabletop */}
        <mesh
          castShadow
          receiveShadow
          position={[0, 0.78, 0]}
          userData={{ isTable: true }}
        >
          <boxGeometry args={[1.5, 0.08, 0.85]} />
          <meshStandardMaterial
            color="#5c3b22"
            roughness={0.45}
            metalness={0.08}
          />
        </mesh>

        <mesh position={[0, 0.73, 0]}>
          <boxGeometry args={[1.42, 0.03, 0.78]} />
          <meshStandardMaterial color="#3b2415" roughness={0.7} />
        </mesh>

        {/* Table legs */}
        {[
          [-0.6, 0, -0.32],
          [0.6, 0, -0.32],
          [-0.6, 0, 0.32],
          [0.6, 0, 0.32],
        ].map(([lx, , lz], i) => (
          <mesh key={i} castShadow position={[lx, 0.38, lz]}>
            <cylinderGeometry args={[0.045, 0.055, 0.76, 12]} />
            <meshStandardMaterial
              color={legColor}
              roughness={0.7}
              metalness={0.0}
            />
          </mesh>
        ))}

        {/* Highlight rim on target table */}
        {isTarget && (
          <mesh position={[0, 0.812, 0]}>
            <boxGeometry args={[1.41, 0.003, 0.81]} />
            <meshStandardMaterial
              color="#00f5ff"
              emissive="#00f5ff"
              emissiveIntensity={0.3}
              transparent
              opacity={0.15}
            />
          </mesh>
        )}
      </group>
    </RigidBody>
  );
}

export default function Tables() {
  return (
    <>
      {/* Left table — cup starts here */}
      <Table position={[-2.5, 0, 0]} />
      {/* Right table — target placement */}
      <Table position={[2.5, 0, 0]} isTarget />
    </>
  );
}
