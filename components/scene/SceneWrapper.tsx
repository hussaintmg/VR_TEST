'use client'

import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { XR, createXRStore } from '@react-three/xr'
import { Physics } from '@react-three/rapier'
import { Environment } from '@react-three/drei'
import { useStore } from '@/store/useStore'
import Room from './Room'
import Tables from './Tables'
import Cup from './Cup'
import Lighting from './Lighting'
import PlayerController from './PlayerController'
import VRController from './VRController'
import HUD from './HUD'

const xrStore = createXRStore()

export default function SceneWrapper() {
  const { controlMode } = useStore()
  const [pointerLocked, setPointerLocked] = useState(false)
  const canvasContainerRef = useRef<HTMLDivElement>(null)

  // Track pointer lock state
  useEffect(() => {
    const onLock = () => setPointerLocked(true)
    const onUnlock = () => setPointerLocked(false)
    document.addEventListener('pointerlockchange', onLock)
    document.addEventListener('pointerlockchange', onUnlock)

    // Actually differentiate
    const onChange = () => {
      setPointerLocked(!!document.pointerLockElement)
    }
    document.addEventListener('pointerlockchange', onChange)
    return () => document.removeEventListener('pointerlockchange', onChange)
  }, [])

  const handleCanvasClick = () => {
    if (controlMode === 'keyboard' && !pointerLocked) {
      canvasContainerRef.current?.requestPointerLock()
    }
  }

  const handleEnterVR = async () => {
    await xrStore.enterVR()
  }

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        background: '#020408',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Canvas container */}
      <div
        ref={canvasContainerRef}
        style={{ width: '100%', height: '100%' }}
        onClick={handleCanvasClick}
      >
        <Canvas
          shadows
          camera={{ fov: 75, near: 0.01, far: 100 }}
          gl={{
            antialias: true,
            toneMapping: 3,
            toneMappingExposure: 1.2,
            outputColorSpace: 'srgb',
          }}
          style={{ width: '100%', height: '100%' }}
        >
          <XR store={xrStore}>
            <Suspense fallback={null}>
              <Physics gravity={[0, -9.81, 0]}>
                <Lighting />
                <Room />
                <Tables />
                <Cup />
                <PlayerController pointerLocked={pointerLocked} />
                <VRController />
              </Physics>
              <Environment preset="apartment" background={false} />
              <fog attach="fog" args={['#080c14', 8, 22]} />
            </Suspense>
          </XR>
        </Canvas>
      </div>

      {/* HUD */}
      <HUD pointerLocked={pointerLocked} />

      {/* VR Enter Button */}
      {controlMode === 'vr' && (
        <button
          onClick={handleEnterVR}
          style={{
            position: 'fixed',
            bottom: 32,
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '0.8rem 2.5rem',
            background: 'rgba(139, 0, 255, 0.15)',
            border: '1px solid rgba(139, 0, 255, 0.5)',
            borderRadius: '3px',
            color: '#cc88ff',
            fontFamily: 'Orbitron, monospace',
            fontSize: '0.8rem',
            letterSpacing: '0.15em',
            cursor: 'pointer',
            backdropFilter: 'blur(12px)',
            zIndex: 600,
          }}
        >
          ENTER VR
        </button>
      )}

      {/* Back button */}
      <button
        onClick={() => window.history.back()}
        style={{
          position: 'fixed',
          top: 16,
          left: 20,
          padding: '0.4rem 1rem',
          background: 'rgba(0,0,0,0.5)',
          border: '1px solid rgba(0,245,255,0.15)',
          borderRadius: '2px',
          color: 'rgba(0,245,255,0.5)',
          fontFamily: 'Orbitron, monospace',
          fontSize: '0.6rem',
          letterSpacing: '0.15em',
          cursor: 'pointer',
          backdropFilter: 'blur(8px)',
          zIndex: 600,
        }}
      >
        ← BACK
      </button>
    </div>
  )
}