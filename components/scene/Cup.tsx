'use client'

import { useRef, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RigidBody, RapierRigidBody } from '@react-three/rapier'
import * as THREE from 'three'
import { useStore } from '@/store/useStore'

export default function Cup() {
  const { camera } = useThree()
  const store = useStore()
  const rigidBodyRef = useRef<RapierRigidBody>(null!)
  const meshGroupRef = useRef<THREE.Group>(null!)
  const isHovered = useRef(false)
  const isHeld = useRef(false)
  const raycaster = useRef(new THREE.Raycaster())
  const center = useRef(new THREE.Vector2(0, 0))

  // Mouse events on window (not canvas, to avoid pointer lock issues)
  useEffect(() => {
    const handleMouseDown = (e: MouseEvent) => {
      // Left click = pick up
      if (e.button === 0 && isHovered.current && !isHeld.current) {
        isHeld.current = true
        store.setIsHoldingCup(true)
        store.setInteractionState('holding')
        store.setPrompt({ visible: false, action: null })

        if (rigidBodyRef.current) {
          rigidBodyRef.current.setGravityScale(0, true)
          rigidBodyRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true)
          rigidBodyRef.current.setAngvel({ x: 0, y: 0, z: 0 }, true)
        }
      }

      // Right click = place or drop
      if (e.button === 2 && isHeld.current) {
        isHeld.current = false
        store.setIsHoldingCup(false)
        store.setIsHoveringCup(false)
        store.setIsHoveringTable(false)
        store.setInteractionState('idle')
        store.setPrompt({ visible: false, action: null })

        if (rigidBodyRef.current) {
          rigidBodyRef.current.setGravityScale(1, true)
          // Give slight forward toss
          const dir = new THREE.Vector3()
          camera.getWorldDirection(dir)
          rigidBodyRef.current.setLinvel(
            { x: dir.x * 1.5, y: 0.5, z: dir.z * 1.5 },
            true
          )
        }
      }
    }

    const handleContextMenu = (e: MouseEvent) => e.preventDefault()

    window.addEventListener('mousedown', handleMouseDown)
    window.addEventListener('contextmenu', handleContextMenu)
    return () => {
      window.removeEventListener('mousedown', handleMouseDown)
      window.removeEventListener('contextmenu', handleContextMenu)
    }
  }, [camera, store])

  useFrame(() => {
    if (!rigidBodyRef.current || !meshGroupRef.current) return

    // Raycast from screen center
    raycaster.current.setFromCamera(center.current, camera)

    // — Hover detection (only when not held) —
    if (!isHeld.current) {
      const hits = raycaster.current.intersectObject(meshGroupRef.current, true)
      const hovering = hits.length > 0 && hits[0].distance < 4.5

      if (hovering !== isHovered.current) {
        isHovered.current = hovering
        store.setIsHoveringCup(hovering)

        if (hovering) {
          store.setPrompt({ visible: true, action: 'pickup' })
        } else {
          store.setPrompt({ visible: false, action: null })
        }
      }
    }

    // — While held: follow camera —
    if (isHeld.current) {
      const forward = new THREE.Vector3()
      camera.getWorldDirection(forward)

      // Offset: slightly below center of view, in front
      const holdPos = camera.position
        .clone()
        .add(forward.clone().multiplyScalar(0.55))
        .add(new THREE.Vector3(0, -0.2, 0))

      const current = rigidBodyRef.current.translation()
      const lerped = new THREE.Vector3(current.x, current.y, current.z).lerp(holdPos, 0.2)

      rigidBodyRef.current.setTranslation(
        { x: lerped.x, y: lerped.y, z: lerped.z },
        true
      )
      rigidBodyRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true)
      rigidBodyRef.current.setAngvel({ x: 0, y: 0, z: 0 }, true)

      // Raycast for table surface to show place/drop hint
      const tableMeshes: THREE.Object3D[] = []
      meshGroupRef.current.parent?.parent?.parent?.traverse((obj) => {
        if ((obj as THREE.Mesh).userData?.isTable) tableMeshes.push(obj)
      })

      if (tableMeshes.length > 0) {
        const tableHits = raycaster.current.intersectObjects(tableMeshes, false)
        if (tableHits.length > 0) {
          store.setIsHoveringTable(true)
          store.setPrompt({ visible: true, action: 'place' })
        } else {
          store.setIsHoveringTable(false)
          store.setPrompt({ visible: true, action: 'drop' })
        }
      } else {
        store.setPrompt({ visible: true, action: 'drop' })
      }
    }
  })

  return (
    <RigidBody
      ref={rigidBodyRef}
      position={[-2.5, 0.92, 0]}
      mass={0.3}
      restitution={0.2}
      friction={0.9}
      linearDamping={0.6}
      angularDamping={0.9}
      colliders="hull"
    >
      <group ref={meshGroupRef}>
        {/* Cup body */}
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.055, 0.042, 0.14, 20]} />
          <meshStandardMaterial
            color="#e8d5c0"
            roughness={0.3}
            metalness={0.2}
          />
        </mesh>

        {/* Rim */}
        <mesh position={[0, 0.072, 0]} castShadow>
          <torusGeometry args={[0.056, 0.005, 8, 24]} />
          <meshStandardMaterial color="#c8b8a0" roughness={0.2} metalness={0.35} />
        </mesh>

        {/* Base */}
        <mesh position={[0, -0.068, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.007, 16]} />
          <meshStandardMaterial color="#c0a888" roughness={0.4} metalness={0.1} />
        </mesh>

        {/* Handle */}
        <mesh position={[0.075, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.03, 0.005, 8, 14, Math.PI]} />
          <meshStandardMaterial color="#d0b898" roughness={0.35} metalness={0.1} />
        </mesh>
      </group>
    </RigidBody>
  )
}