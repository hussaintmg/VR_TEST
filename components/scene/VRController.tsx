'use client'

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useXR, useXRInputSourceStates, useXRControllerButtonEvent } from '@react-three/xr'
import type { XRControllerState } from '@react-three/xr'
import { useStore } from '@/store/useStore'

export default function VRController() {
  const store = useStore()

  // useXR with selector — 'session' exists (null when not presenting)
  const session = useXR((s) => s.session)
  const isPresenting = session != null

  // Sync VR active state every frame
  useFrame(() => {
    store.setVrSessionActive(isPresenting)
  })

  if (!isPresenting) return null

  return <VRButtonListeners />
}

// Separate component so hooks run only when actually in VR
function VRButtonListeners() {
  const store = useStore()
  const inputSources = useXRInputSourceStates()

  // Get controller states
  const controllers = inputSources.filter(
    (s): s is XRControllerState => s.type === 'controller'
  )

  const leftController = controllers.find((c) => c.inputSource.handedness === 'left')
  const rightController = controllers.find((c) => c.inputSource.handedness === 'right')

  // Right trigger = pick up / drop
  useXRControllerButtonEvent(rightController, 'xr-standard-trigger', (state) => {
    if (state === 'pressed') {
      if (store.isHoveringCup && !store.isHoldingCup) {
        store.setIsHoldingCup(true)
        store.setInteractionState('holding')
      } else if (store.isHoldingCup) {
        store.setIsHoldingCup(false)
        store.setInteractionState('dropping')
        store.setPrompt({ visible: false, action: null })
      }
    }
  })

  // Left trigger = place on table if hovering table
  useXRControllerButtonEvent(leftController, 'xr-standard-trigger', (state) => {
    if (state === 'pressed' && store.isHoldingCup && store.isHoveringTable) {
      store.setIsHoldingCup(false)
      store.setInteractionState('placing')
      store.setPrompt({ visible: false, action: null })
    }
  })

  return null
}