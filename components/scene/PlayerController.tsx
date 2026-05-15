'use client'

import { useRef, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useXR, useXRInputSourceStates } from '@react-three/xr'
import type { XRControllerState } from '@react-three/xr'
import * as THREE from 'three'
import { usePlayerControls } from '@/hooks/usePlayerControls'
import { useStore } from '@/store/useStore'

const MOVE_SPEED = 4.5
const SPRINT_MULTIPLIER = 1.7
const PLAYER_HEIGHT = 1.65
const BOB_SPEED = 9
const BOB_AMOUNT = 0.022

interface PlayerControllerProps {
  pointerLocked: boolean
}

export default function PlayerController({ pointerLocked }: PlayerControllerProps) {
  const { camera } = useThree()
  const controls = usePlayerControls()
  const { controlMode } = useStore()
  const bobTime = useRef(0)
  const euler = useRef(new THREE.Euler(0, 0, 0, 'YXZ'))
  const initialized = useRef(false)

  // VR state
  const session = useXR((s) => s.session)
  const isPresenting = session != null
  const inputSources = useXRInputSourceStates()

  useEffect(() => {
    if (!initialized.current) {
      camera.position.set(0, PLAYER_HEIGHT, 2.5)
      euler.current.set(0, 0, 0)
      camera.quaternion.setFromEuler(euler.current)
      initialized.current = true
    }
  }, [camera])

  // Mouse look — desktop only
  useEffect(() => {
    if (controlMode !== 'keyboard') return

    const onMouseMove = (e: MouseEvent) => {
      if (!document.pointerLockElement) return
      const sensitivity = 0.002
      euler.current.y -= e.movementX * sensitivity
      euler.current.x -= e.movementY * sensitivity
      euler.current.x = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, euler.current.x))
      camera.quaternion.setFromEuler(euler.current)
    }

    window.addEventListener('mousemove', onMouseMove)
    return () => window.removeEventListener('mousemove', onMouseMove)
  }, [camera, controlMode])

  useFrame((_, delta) => {
    // ── VR locomotion via left thumbstick ──
    if (isPresenting && controlMode === 'vr') {
      const controllers = inputSources.filter(
        (s): s is XRControllerState => s.type === 'controller'
      )
      const leftCtrl = controllers.find((c) => c.inputSource.handedness === 'left')

      if (leftCtrl) {
        const thumbstick = leftCtrl.gamepad?.['xr-standard-thumbstick']
        const xAxis = (thumbstick as any)?.xAxis ?? 0
        const yAxis = (thumbstick as any)?.yAxis ?? 0

        if (Math.abs(xAxis) > 0.12 || Math.abs(yAxis) > 0.12) {
          const forward = new THREE.Vector3()
          const right = new THREE.Vector3()
          camera.getWorldDirection(forward)
          forward.y = 0
          forward.normalize()
          right.crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize()

          const speed = MOVE_SPEED * delta
          camera.position.addScaledVector(forward, -yAxis * speed)
          camera.position.addScaledVector(right, xAxis * speed)

          // Clamp to room
          camera.position.x = THREE.MathUtils.clamp(camera.position.x, -6.4, 6.4)
          camera.position.z = THREE.MathUtils.clamp(camera.position.z, -4.4, 4.4)
        }
      }

      // Right thumbstick X = snap turn
      const rightCtrl = controllers.find((c) => c.inputSource.handedness === 'right')
      if (rightCtrl) {
        const thumbstick = rightCtrl.gamepad?.['xr-standard-thumbstick']
        const xAxis = (thumbstick as any)?.xAxis ?? 0
        if (Math.abs(xAxis) > 0.7) {
          euler.current.y -= Math.sign(xAxis) * (Math.PI / 6)
          camera.quaternion.setFromEuler(euler.current)
        }
      }

      return
    }

    // ── Desktop WASD ──
    if (controlMode !== 'keyboard' || !pointerLocked) return

    const keys = controls.current
    const speed = (keys.sprint ? MOVE_SPEED * SPRINT_MULTIPLIER : MOVE_SPEED) * delta

    const forward = new THREE.Vector3()
    const right = new THREE.Vector3()
    camera.getWorldDirection(forward)
    forward.y = 0
    forward.normalize()
    right.crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize()

    let moved = false
    if (keys.forward)  { camera.position.addScaledVector(forward, speed);  moved = true }
    if (keys.backward) { camera.position.addScaledVector(forward, -speed); moved = true }
    if (keys.right)    { camera.position.addScaledVector(right, speed);    moved = true }
    if (keys.left)     { camera.position.addScaledVector(right, -speed);   moved = true }

    camera.position.x = THREE.MathUtils.clamp(camera.position.x, -6.4, 6.4)
    camera.position.z = THREE.MathUtils.clamp(camera.position.z, -4.4, 4.4)

    // Head bob
    if (moved) {
      bobTime.current += delta * BOB_SPEED
      camera.position.y = PLAYER_HEIGHT + Math.sin(bobTime.current) * BOB_AMOUNT
    } else {
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, PLAYER_HEIGHT, 0.12)
    }
  })

  return null
}