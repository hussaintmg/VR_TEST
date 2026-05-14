"use client";

import { useRef, useMemo } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

interface LaserPointerProps {
  active?: boolean;
  color?: string;
  length?: number;
}

export default function LaserPointer({ 
  active = true, 
  color = "#ffffff", 
  length = 2 
}: LaserPointerProps) {
  const meshRef = useRef<THREE.Mesh>(null!);
  
  const material = useMemo(() => new THREE.MeshBasicMaterial({
    color: new THREE.Color(color),
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }), [color]);

  const geometry = useMemo(() => {
    const geo = new THREE.CylinderGeometry(0.001, 0.003, length, 8);
    geo.applyMatrix4(new THREE.Matrix4().makeTranslation(0, -length / 2, 0));
    geo.applyMatrix4(new THREE.Matrix4().makeRotationX(Math.PI / 2));
    return geo;
  }, [length]);

  useFrame((_state, delta) => {
    if (meshRef.current) {
      // Pulse effect
      const scale = active ? 1 : 0;
      meshRef.current.scale.lerp(new THREE.Vector3(scale, scale, scale), 10 * delta);
      
      if (active) {
        // Access material via mesh to avoid React 19 immutability check on local variable
        (meshRef.current.material as THREE.MeshBasicMaterial).opacity = 0.4 + Math.sin(Date.now() * 0.01) * 0.1;
      }
    }
  });

  return (
    <mesh ref={meshRef} geometry={geometry} material={material} />
  );
}
