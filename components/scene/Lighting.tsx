'use client'

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function Lighting() {
  const spotRef1 = useRef<THREE.SpotLight>(null!)
  const spotRef2 = useRef<THREE.SpotLight>(null!)

  return (
    <>
      {/* Ambient fill */}
      <ambientLight intensity={0.15} color="#1a3050" />

      {/* Main directional light (warm from above-right) */}
      <directionalLight
        position={[5, 8, 3]}
        intensity={1.2}
        color="#ffe8cc"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={30}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />

      {/* Cool fill light from opposite side */}
      <directionalLight
        position={[-4, 4, -3]}
        intensity={0.4}
        color="#4080ff"
      />

      {/* Ceiling spot over left table */}
      <spotLight
        ref={spotRef1}
        position={[-2.5, 4, 0]}
        angle={0.4}
        penumbra={0.7}
        intensity={2}
        color="#ffe4b0"
        castShadow
        shadow-mapSize={[1024, 1024]}
        target-position={[-2.5, 0, 0]}
      />

      {/* Ceiling spot over right table */}
      <spotLight
        ref={spotRef2}
        position={[2.5, 4, 0]}
        angle={0.4}
        penumbra={0.7}
        intensity={2}
        color="#ffe4b0"
        castShadow
        shadow-mapSize={[1024, 1024]}
        target-position={[2.5, 0, 0]}
      />

      {/* Rim light from behind */}
      <pointLight
        position={[0, 2, -4]}
        intensity={0.8}
        color="#0040ff"
        distance={8}
      />

      {/* Ground bounce */}
      <pointLight
        position={[0, 0.2, 0]}
        intensity={0.3}
        color="#ff8844"
        distance={5}
      />

      {/* Hemisphere sky/ground */}
      <hemisphereLight
        args={['#304060', '#1a0a00', 0.4]}
      />
    </>
  )
}