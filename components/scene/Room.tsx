'use client'

import { RigidBody } from '@react-three/rapier'
import * as THREE from 'three'

export default function Room() {
  const floorMat = {
    color: new THREE.Color(0.18, 0.16, 0.14),
    roughness: 0.55,
    metalness: 0.05,
  }
  const wallMat = {
    color: new THREE.Color(0.22, 0.2, 0.19),
    roughness: 0.85,
    metalness: 0.0,
  }
  const ceilingMat = {
    color: new THREE.Color(0.12, 0.11, 0.1),
    roughness: 0.9,
  }

  return (
    <group>
      {/* Floor */}
      <RigidBody type="fixed" colliders="cuboid" friction={0.9}>
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <planeGeometry args={[14, 14, 12, 12]} />
          <meshStandardMaterial {...floorMat} />
        </mesh>
      </RigidBody>

      {/* Floor tiles detail overlay */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial
          color="#ffffff"
          transparent
          opacity={0.02}
          wireframe
        />
      </mesh>

      {/* Back wall */}
      <RigidBody type="fixed" colliders="cuboid">
        <mesh receiveShadow position={[0, 2.5, -5]}>
          <boxGeometry args={[14, 5, 0.2]} />
          <meshStandardMaterial {...wallMat} />
        </mesh>
      </RigidBody>

      {/* Front wall */}
      <mesh receiveShadow position={[0, 2.5, 5]}>
        <boxGeometry args={[14, 5, 0.2]} />
        <meshStandardMaterial {...wallMat} />
      </mesh>

      {/* Left wall */}
      <RigidBody type="fixed" colliders="cuboid">
        <mesh receiveShadow position={[-7, 2.5, 0]}>
          <boxGeometry args={[0.2, 5, 14]} />
          <meshStandardMaterial {...wallMat} />
        </mesh>
      </RigidBody>

      {/* Right wall */}
      <RigidBody type="fixed" colliders="cuboid">
        <mesh receiveShadow position={[7, 2.5, 0]}>
          <boxGeometry args={[0.2, 5, 14]} />
          <meshStandardMaterial {...wallMat} />
        </mesh>
      </RigidBody>

      {/* Ceiling */}
      <mesh position={[0, 5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial {...ceilingMat} />
      </mesh>

      {/* Baseboard left */}
      <mesh position={[-6.9, 0.06, 0]}>
        <boxGeometry args={[0.12, 0.12, 14]} />
        <meshStandardMaterial color="#2a2320" roughness={0.9} />
      </mesh>

      {/* Baseboard right */}
      <mesh position={[6.9, 0.06, 0]}>
        <boxGeometry args={[0.12, 0.12, 14]} />
        <meshStandardMaterial color="#2a2320" roughness={0.9} />
      </mesh>

      {/* Baseboard back */}
      <mesh position={[0, 0.06, -4.9]}>
        <boxGeometry args={[14, 0.12, 0.12]} />
        <meshStandardMaterial color="#2a2320" roughness={0.9} />
      </mesh>

      {/* Ceiling light fixtures */}
      {[-2.5, 2.5].map((x, i) => (
        <group key={i} position={[x, 4.88, 0]}>
          <mesh>
            <boxGeometry args={[0.3, 0.06, 0.3]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.3} metalness={0.5} />
          </mesh>
          <mesh position={[0, -0.04, 0]}>
            <boxGeometry args={[0.24, 0.02, 0.24]} />
            <meshStandardMaterial
              color="#fffae8"
              emissive="#fffae8"
              emissiveIntensity={2}
            />
          </mesh>
        </group>
      ))}

      {/* Ambient wall sconces */}
      {[
        { x: -6.8, z: -3 },
        { x: -6.8, z: 3 },
        { x: 6.8, z: -3 },
        { x: 6.8, z: 3 },
      ].map((pos, i) => (
        <group key={i} position={[pos.x, 2.2, pos.z]}>
          <mesh>
            <boxGeometry args={[0.06, 0.2, 0.08]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.6} />
          </mesh>
          <pointLight intensity={0.4} color="#ff9944" distance={3} decay={2} />
        </group>
      ))}
    </group>
  )
}