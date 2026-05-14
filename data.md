# Project Full Code Backup

## 📄 hooks\useInteraction.ts
```typescript

```

---

## 📄 hooks\usePhysics.ts
```typescript

```

---

## 📄 hooks\usePlayerControls.ts
```typescript
'use client'

import { useEffect, useRef } from 'react'
import { useStore } from '@/store/useStore'

export interface PlayerControls {
  forward: boolean
  backward: boolean
  left: boolean
  right: boolean
  sprint: boolean
}

export function usePlayerControls() {
  const keys = useRef<PlayerControls>({
    forward: false,
    backward: false,
    left: false,
    right: false,
    sprint: false,
  })

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW': case 'ArrowUp':    keys.current.forward  = true; break
        case 'KeyS': case 'ArrowDown':  keys.current.backward = true; break
        case 'KeyA': case 'ArrowLeft':  keys.current.left     = true; break
        case 'KeyD': case 'ArrowRight': keys.current.right    = true; break
        case 'ShiftLeft':               keys.current.sprint   = true; break
      }
    }
    const onKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW': case 'ArrowUp':    keys.current.forward  = false; break
        case 'KeyS': case 'ArrowDown':  keys.current.backward = false; break
        case 'KeyA': case 'ArrowLeft':  keys.current.left     = false; break
        case 'KeyD': case 'ArrowRight': keys.current.right    = false; break
        case 'ShiftLeft':               keys.current.sprint   = false; break
      }
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [])

  return keys
}
```

---

## 📄 store\useStore.ts
```typescript
import { create } from 'zustand'
import type { ControlMode, InteractionState, InteractionPromptData } from '@/types'

interface AppState {
  controlMode: ControlMode
  setControlMode: (mode: ControlMode) => void

  interactionState: InteractionState
  setInteractionState: (state: InteractionState) => void

  // Interaction tracking
  heldObjectIdLeft: string | null
  setHeldObjectIdLeft: (id: string | null) => void
  
  heldObjectIdRight: string | null
  setHeldObjectIdRight: (id: string | null) => void

  hoveredObjectIdLeft: string | null
  setHoveredObjectIdLeft: (id: string | null) => void

  hoveredObjectIdRight: string | null
  setHoveredObjectIdRight: (id: string | null) => void

  // Legacy/Helper state
  isHoldingCup: boolean
  setIsHoldingCup: (val: boolean) => void

  prompt: InteractionPromptData
  setPrompt: (data: InteractionPromptData) => void

  vrSessionActive: boolean
  setVrSessionActive: (val: boolean) => void

  leftHandPinch: boolean
  setLeftHandPinch: (val: boolean) => void
  rightHandPinch: boolean
  setRightHandPinch: (val: boolean) => void
}

export const useStore = create<AppState>((set) => ({
  controlMode: null,
  setControlMode: (mode) => set({ controlMode: mode }),

  interactionState: 'idle',
  setInteractionState: (state) => set({ interactionState: state }),

  heldObjectIdLeft: null,
  setHeldObjectIdLeft: (id) => set((state) => ({ 
    heldObjectIdLeft: id,
    isHoldingCup: id === 'cup-1' || state.heldObjectIdRight === 'cup-1'
  })),

  heldObjectIdRight: null,
  setHeldObjectIdRight: (id) => set((state) => ({ 
    heldObjectIdRight: id,
    isHoldingCup: id === 'cup-1' || state.heldObjectIdLeft === 'cup-1'
  })),

  hoveredObjectIdLeft: null,
  setHoveredObjectIdLeft: (id) => set({ hoveredObjectIdLeft: id }),

  hoveredObjectIdRight: null,
  setHoveredObjectIdRight: (id) => set({ hoveredObjectIdRight: id }),

  isHoldingCup: false,
  setIsHoldingCup: (val) => set({ isHoldingCup: val }),

  prompt: { visible: false, action: null },
  setPrompt: (data) => set({ prompt: data }),

  vrSessionActive: false,
  setVrSessionActive: (val) => set({ vrSessionActive: val }),

  leftHandPinch: false,
  setLeftHandPinch: (val) => set({ leftHandPinch: val }),
  rightHandPinch: false,
  setRightHandPinch: (val) => set({ rightHandPinch: val }),
}))

```

---

## 📄 types\index.ts
```typescript
import { RapierRigidBody } from "@react-three/rapier";
import { Object3D } from "three";

export type ControlMode = 'keyboard' | 'vr' | null

export type InteractionState =
  | 'idle'
  | 'hovering'
  | 'holding'
  | 'placing'
  | 'dropping'

export interface InteractionPromptData {
  visible: boolean
  action: 'pickup' | 'place' | 'drop' | null
  label?: string
}

export interface InteractableObject {
  id: string;
  object: Object3D;
  rigidBody?: RapierRigidBody;
  type: string;
}

```

---

## 📄 components\landing\LandingPage.tsx
```tsx
'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useStore } from '@/store/useStore'
import ParticleField from './ParticleField'
import type { ControlMode } from '@/types'

export default function LandingPage() {
  const router = useRouter()
  const { setControlMode } = useStore()
  const [entered, setEntered] = useState(false)
  const [hoveredBtn, setHoveredBtn] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const handleSelect = async (mode: ControlMode) => {
    if (!mode) return
    setEntered(true)
    setControlMode(mode)

    // Brief cinematic delay
    await new Promise((r) => setTimeout(r, 800))
    router.push('/scene')
  }

  return (
    <div
      ref={containerRef}
      style={{
        width: '100vw',
        height: '100vh',
        background: 'radial-gradient(ellipse at 50% 60%, #030d1a 0%, #020408 70%)',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        opacity: entered ? 0 : 1,
        transition: 'opacity 0.8s ease',
      }}
    >
      <ParticleField />

      {/* Grid overlay */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `
            linear-gradient(rgba(0,245,255,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,245,255,0.03) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      {/* Vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at center, transparent 40%, rgba(2,4,8,0.85) 100%)',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      {/* Top scanline bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '2px',
          background: 'linear-gradient(90deg, transparent, #00f5ff, #0080ff, transparent)',
          zIndex: 2,
          animation: 'scanline 3s ease-in-out infinite',
        }}
      />

      {/* Scanline animation */}
      <style>{`
        @keyframes scanline {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 1; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
        @keyframes glitch {
          0% { clip-path: inset(0 0 98% 0); transform: translate(-2px, 0); }
          10% { clip-path: inset(40% 0 50% 0); transform: translate(2px, 0); }
          20% { clip-path: inset(70% 0 20% 0); transform: translate(-2px, 0); }
          30% { clip-path: inset(0 0 98% 0); transform: translate(0, 0); }
          100% { clip-path: inset(0 0 98% 0); transform: translate(0, 0); }
        }
        @keyframes pulse-ring {
          0% { transform: scale(1); opacity: 0.6; }
          100% { transform: scale(1.5); opacity: 0; }
        }
        @keyframes btn-shine {
          0% { left: -100%; }
          100% { left: 200%; }
        }
      `}</style>

      {/* Main content */}
      <div
        style={{
          position: 'relative',
          zIndex: 3,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '2rem',
          textAlign: 'center',
          padding: '2rem',
        }}
      >
        {/* Badge */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.3rem 1rem',
            background: 'rgba(0, 245, 255, 0.07)',
            border: '1px solid rgba(0, 245, 255, 0.2)',
            borderRadius: '2px',
            fontSize: '0.65rem',
            fontFamily: 'Orbitron, monospace',
            letterSpacing: '0.25em',
            color: '#00f5ff',
            textTransform: 'uppercase',
          }}
        >
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: '#00f5ff',
              boxShadow: '0 0 8px #00f5ff',
              animation: 'scanline 1.5s ease-in-out infinite',
            }}
          />
          WebXR Training Platform v2.0
        </div>

        {/* Title */}
        <div style={{ position: 'relative' }}>
          <h1
            style={{
              fontFamily: 'Orbitron, monospace',
              fontSize: 'clamp(2.5rem, 7vw, 5.5rem)',
              fontWeight: 900,
              letterSpacing: '0.08em',
              lineHeight: 1.1,
              background: 'linear-gradient(135deg, #ffffff 0%, #00f5ff 40%, #0080ff 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              textShadow: 'none',
              animation: 'float 4s ease-in-out infinite',
              position: 'relative',
            }}
          >
            NEXUS
            <br />
            TRAINING
          </h1>
          {/* Glitch layer */}
          <h1
            aria-hidden
            style={{
              fontFamily: 'Orbitron, monospace',
              fontSize: 'clamp(2.5rem, 7vw, 5.5rem)',
              fontWeight: 900,
              letterSpacing: '0.08em',
              lineHeight: 1.1,
              position: 'absolute',
              inset: 0,
              color: '#00f5ff',
              opacity: 0.4,
              animation: 'glitch 5s step-end infinite',
              pointerEvents: 'none',
            }}
          >
            NEXUS
            <br />
            TRAINING
          </h1>
        </div>

        {/* Subtitle */}
        <p
          style={{
            fontFamily: 'Rajdhani, sans-serif',
            fontSize: 'clamp(0.9rem, 2vw, 1.15rem)',
            color: 'rgba(180, 220, 255, 0.6)',
            letterSpacing: '0.12em',
            fontWeight: 300,
            maxWidth: 480,
            lineHeight: 1.6,
            textTransform: 'uppercase',
          }}
        >
          Immersive 3D environment — interact with physics-based objects in full virtual reality
          or desktop first-person mode
        </p>

        {/* Divider */}
        <div
          style={{
            width: 220,
            height: 1,
            background: 'linear-gradient(90deg, transparent, #00f5ff55, transparent)',
          }}
        />

        {/* Buttons */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
            width: '100%',
            maxWidth: 380,
          }}
        >
          <NeonButton
            label="MOUSE & KEYBOARD"
            icon="⌨"
            sub="First-Person Desktop Mode"
            color="#00f5ff"
            hovered={hoveredBtn === 'kb'}
            onHover={() => setHoveredBtn('kb')}
            onLeave={() => setHoveredBtn(null)}
            onClick={() => handleSelect('keyboard')}
          />
          <NeonButton
            label="VIRTUAL REALITY"
            icon="◎"
            sub="WebXR Headset Mode"
            color="#8b00ff"
            hovered={hoveredBtn === 'vr'}
            onHover={() => setHoveredBtn('vr')}
            onLeave={() => setHoveredBtn(null)}
            onClick={() => handleSelect('vr')}
          />
        </div>

        {/* Footer note */}
        <p
          style={{
            fontSize: '0.7rem',
            color: 'rgba(120, 160, 200, 0.35)',
            letterSpacing: '0.15em',
            fontFamily: 'Rajdhani, sans-serif',
            textTransform: 'uppercase',
          }}
        >
          WebXR requires a compatible VR headset
        </p>
      </div>

      {/* Corner decorations */}
      {[
        { top: 20, left: 20 },
        { top: 20, right: 20 },
        { bottom: 20, left: 20 },
        { bottom: 20, right: 20 },
      ].map((pos, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            ...pos,
            width: 30,
            height: 30,
            borderTop: i < 2 ? '1px solid rgba(0,245,255,0.3)' : 'none',
            borderBottom: i >= 2 ? '1px solid rgba(0,245,255,0.3)' : 'none',
            borderLeft: i % 2 === 0 ? '1px solid rgba(0,245,255,0.3)' : 'none',
            borderRight: i % 2 === 1 ? '1px solid rgba(0,245,255,0.3)' : 'none',
            zIndex: 3,
            pointerEvents: 'none',
          }}
        />
      ))}
    </div>
  )
}

// ─── Neon Button ───────────────────────────────────────────────────────────────

interface NeonButtonProps {
  label: string
  icon: string
  sub: string
  color: string
  hovered: boolean
  onHover: () => void
  onLeave: () => void
  onClick: () => void
}

function NeonButton({ label, icon, sub, color, hovered, onHover, onLeave, onClick }: NeonButtonProps) {
  return (
    <button
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      onClick={onClick}
      style={{
        position: 'relative',
        width: '100%',
        padding: '1rem 1.5rem',
        background: hovered
          ? `rgba(${color === '#00f5ff' ? '0,245,255' : '139,0,255'}, 0.12)`
          : 'rgba(4, 14, 28, 0.7)',
        border: `1px solid ${hovered ? color : color + '44'}`,
        borderRadius: '3px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        transition: 'all 0.25s ease',
        backdropFilter: 'blur(12px)',
        overflow: 'hidden',
        boxShadow: hovered
          ? `0 0 24px ${color}44, inset 0 0 24px ${color}11`
          : `0 0 8px ${color}11`,
      }}
    >
      {/* Shine effect */}
      {hovered && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: '-100%',
            width: '60%',
            height: '100%',
            background: `linear-gradient(90deg, transparent, ${color}22, transparent)`,
            animation: 'btn-shine 0.6s ease forwards',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Icon */}
      <span
        style={{
          fontSize: '1.8rem',
          color: hovered ? color : color + '88',
          filter: hovered ? `drop-shadow(0 0 8px ${color})` : 'none',
          transition: 'all 0.25s ease',
          minWidth: 32,
          textAlign: 'center',
        }}
      >
        {icon}
      </span>

      {/* Text */}
      <div style={{ textAlign: 'left', flex: 1 }}>
        <div
          style={{
            fontFamily: 'Orbitron, monospace',
            fontSize: '0.85rem',
            fontWeight: 700,
            letterSpacing: '0.12em',
            color: hovered ? '#ffffff' : color + 'cc',
            transition: 'color 0.25s ease',
          }}
        >
          {label}
        </div>
        <div
          style={{
            fontFamily: 'Rajdhani, sans-serif',
            fontSize: '0.75rem',
            color: 'rgba(150, 200, 230, 0.4)',
            letterSpacing: '0.08em',
            marginTop: 2,
          }}
        >
          {sub}
        </div>
      </div>

      {/* Arrow */}
      <div
        style={{
          color: hovered ? color : color + '44',
          fontSize: '1.2rem',
          transform: hovered ? 'translateX(4px)' : 'translateX(0)',
          transition: 'all 0.25s ease',
          filter: hovered ? `drop-shadow(0 0 6px ${color})` : 'none',
        }}
      >
        ›
      </div>
    </button>
  )
}
```

---

## 📄 components\landing\ParticleField.tsx
```tsx
'use client'

import { useEffect, useRef } from 'react'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  opacity: number
  color: string
}

export default function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animRef = useRef<number>(0)
  const particlesRef = useRef<Particle[]>([])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const colors = ['#00f5ff', '#0080ff', '#8b00ff', '#00ff88']
    const count = 120

    particlesRef.current = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      size: Math.random() * 1.8 + 0.3,
      opacity: Math.random() * 0.7 + 0.1,
      color: colors[Math.floor(Math.random() * colors.length)],
    }))

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      const particles = particlesRef.current
      particles.forEach((p, i) => {
        p.x += p.vx
        p.y += p.vy
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1

        // Draw particle
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = p.color + Math.floor(p.opacity * 255).toString(16).padStart(2, '0')
        ctx.fill()

        // Draw connections
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j]
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y)
          if (dist < 120) {
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(p2.x, p2.y)
            ctx.strokeStyle = `rgba(0, 245, 255, ${0.08 * (1 - dist / 120)})`
            ctx.lineWidth = 0.5
            ctx.stroke()
          }
        }
      })

      animRef.current = requestAnimationFrame(draw)
    }

    draw()

    return () => {
      cancelAnimationFrame(animRef.current)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  )
}
```

---

## 📄 components\scene\DesktopInteractions.tsx
```tsx
"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */

import { useThree, useFrame } from "@react-three/fiber";
import { useEffect } from "react";
import * as THREE from "three";
import { useStore } from "@/store/useStore";

export default function DesktopInteractions() {
  const { camera, raycaster, scene } = useThree();
  const { 
    heldObjectIdLeft, 
    setHeldObjectIdLeft,
    setInteractionState,
    controlMode,
    vrSessionActive
  } = useStore();

  useEffect(() => {
    if (controlMode !== "keyboard" || vrSessionActive) return;

    const handleClick = (e: MouseEvent) => {
      if (!document.pointerLockElement) return;

      if (e.button === 0) { // Left Click - Pickup
        if (heldObjectIdLeft) return;

        raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
        const intersects = raycaster.intersectObjects(scene.children, true);
        
        const interactable = intersects.find(i => {
          let curr: THREE.Object3D | null = i.object;
          while (curr) {
            if (curr.userData?.interactable) return true;
            curr = curr.parent;
          }
          return false;
        });

        if (interactable && interactable.distance < 3.5) {
          let curr: THREE.Object3D | null = interactable.object;
          while (curr && !curr.userData?.interactable) curr = curr.parent;
          if (curr) {
            setHeldObjectIdLeft(curr.name || curr.uuid);
            setInteractionState("holding");
          }
        }
      } else if (e.button === 2) { // Right Click - Drop
        if (heldObjectIdLeft) {
          setHeldObjectIdLeft(null);
          setInteractionState("idle");
        }
      }
    };

    window.addEventListener("mousedown", handleClick);
    return () => window.removeEventListener("mousedown", handleClick);
  }, [camera, controlMode, raycaster, scene, heldObjectIdLeft, setHeldObjectIdLeft, setInteractionState, vrSessionActive]);

  useFrame(() => {
    if (controlMode !== "keyboard" || vrSessionActive || !heldObjectIdLeft) return;

    const object = scene.getObjectByName(heldObjectIdLeft);
    if (!object) return;

    const rb = (object as any).userData.rigidBody || (object.parent as any)?.userData?.rigidBody;
    if (rb) {
      const targetPos = new THREE.Vector3(0.3, -0.3, -0.6).applyMatrix4(camera.matrixWorld);
      const targetQuat = camera.quaternion;
      
      rb.setNextKinematicTranslation(targetPos);
      rb.setNextKinematicRotation(targetQuat);
    }
  });

  return null;
}

```

---

## 📄 components\scene\HUD.tsx
```tsx
'use client'

import { useStore } from '@/store/useStore'
import InteractionPrompt from '@/components/ui/InteractionPrompt'

export default function HUD() {
  const { controlMode, vrSessionActive } = useStore()

  return (
    <>
      {/* Crosshair — keyboard mode only */}
      {controlMode === 'keyboard' && !vrSessionActive && (
        <div
          style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 16,
            height: 16,
            pointerEvents: 'none',
            zIndex: 500,
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: 0,
              right: 0,
              height: 1,
              background: 'rgba(255,255,255,0.7)',
              transform: 'translateY(-50%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 0,
              bottom: 0,
              width: 1,
              background: 'rgba(255,255,255,0.7)',
              transform: 'translateX(-50%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: 3,
              height: 3,
              borderRadius: '50%',
              background: '#00f5ff',
              transform: 'translate(-50%, -50%)',
              boxShadow: '0 0 6px #00f5ff',
            }}
          />
        </div>
      )}

      {/* Interaction prompt */}
      <InteractionPrompt />

      {/* Mode indicator */}
      {!vrSessionActive && (
        <div
          style={{
            position: 'fixed',
            top: 16,
            right: 20,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontFamily: 'Orbitron, monospace',
            fontSize: '0.6rem',
            color: 'rgba(0, 245, 255, 0.4)',
            letterSpacing: '0.15em',
            pointerEvents: 'none',
            zIndex: 500,
          }}
        >
          <div
            style={{
              width: 5,
              height: 5,
              borderRadius: '50%',
              background: '#00f5ff',
              boxShadow: '0 0 6px #00f5ff',
              animation: 'scanline 2s ease-in-out infinite',
            }}
          />
          {controlMode === 'keyboard' ? 'DESKTOP MODE' : 'VR READY'}
        </div>
      )}

      {/* Click to start hint (keyboard only) */}
      {controlMode === 'keyboard' && !vrSessionActive && (
        <ClickToStart />
      )}

      <style>{`
        @keyframes scanline {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 1; }
        }
      `}</style>
    </>
  )
}

function ClickToStart() {
  return (
    <div
      style={{
        position: 'fixed',
        bottom: 24,
        left: 24,
        fontFamily: 'Rajdhani, sans-serif',
        fontSize: '0.75rem',
        color: 'rgba(150, 200, 230, 0.35)',
        letterSpacing: '0.1em',
        pointerEvents: 'none',
        zIndex: 500,
        textTransform: 'uppercase',
      }}
    >
      Click screen to capture mouse · ESC to release
    </div>
  )
}
```

---

## 📄 components\scene\Lighting.tsx
```tsx
'use client'

import { useRef } from 'react'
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
```

---

## 📄 components\scene\PlayerController.tsx
```tsx
/* eslint-disable react-hooks/immutability */
"use client";

import { useRef, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { PointerLockControls } from "@react-three/drei";
import * as THREE from "three";
import { usePlayerControls } from "@/hooks/usePlayerControls";
import { useStore } from "@/store/useStore";

const MOVE_SPEED = 4;
const SPRINT_MULTIPLIER = 1.8;
const PLAYER_HEIGHT = 1.65;
const BOB_SPEED = 8;
const BOB_AMOUNT = 0.025;

export default function PlayerController() {
  const { camera } = useThree();
  const controls = usePlayerControls();
  const bobTime = useRef(0);
  const isMoving = useRef(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const lockRef = useRef<any>(null);
  const { controlMode } = useStore();



  useEffect(() => {
    camera.position.set(0, PLAYER_HEIGHT, 2.5);
  }, [camera]);

  useFrame((_, delta) => {
    if (!lockRef.current?.isLocked) return;

    const keys = controls.current;
    const speed =
      (keys.sprint ? MOVE_SPEED * SPRINT_MULTIPLIER : MOVE_SPEED) * delta;

    const dir = new THREE.Vector3();
    const forward = new THREE.Vector3();
    const right = new THREE.Vector3();

    camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();

    right.crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

    if (keys.forward) dir.add(forward);
    if (keys.backward) dir.sub(forward);
    if (keys.right) dir.add(right);
    if (keys.left) dir.sub(right);

    isMoving.current = dir.lengthSq() > 0;

    if (isMoving.current) {
      dir.normalize();
      camera.position.addScaledVector(dir, speed);
    }

    // Clamp to room bounds
    camera.position.x = THREE.MathUtils.clamp(camera.position.x, -6.5, 6.5);
    camera.position.z = THREE.MathUtils.clamp(camera.position.z, -4.5, 4.5);

    // Head bob
    if (isMoving.current) {
      bobTime.current += delta * BOB_SPEED;
      const bobY = Math.sin(bobTime.current) * BOB_AMOUNT;
      // const bobX = Math.cos(bobTime.current * 0.5) * BOB_AMOUNT * 0.5
      camera.position.y = PLAYER_HEIGHT + bobY;
    } else {
      camera.position.y = THREE.MathUtils.lerp(
        camera.position.y,
        PLAYER_HEIGHT,
        0.1,
      );
    }
  });

  if (controlMode !== "keyboard") return null;

  return <PointerLockControls ref={lockRef} makeDefault />;
}

```

---

## 📄 components\scene\Room.tsx
```tsx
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
```

---

## 📄 components\scene\SceneWrapper.tsx
```tsx
"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */

import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import { XR, createXRStore } from "@react-three/xr";
import { Environment, Stats } from "@react-three/drei";
import Lighting from "./Lighting";
import Room from "./Room";
import Tables from "./Tables";
import HUD from "./HUD";
import PlayerController from "./PlayerController";
import DesktopInteractions from "./DesktopInteractions";
import { useRouter } from "next/navigation";

// Modular XR Components
import PhysicsWorld from "./xr/PhysicsWorld";
import XRPlayer from "./xr/XRPlayer";
import { CustomHand, CustomController } from "./xr/XRHands";
import HandTracking from "./xr/HandTracking";
import VRInteractions from "./xr/VRInteractions";
import InteractableCup from "./xr/InteractableCup";

// Safely monkey-patch XRFrame.getPose and getJointPose to ignore the broken WebXR API Emulator extension
if (typeof window !== "undefined") {
  const patchXR = () => {
    const XRFrame = (window as any).XRFrame;
    if (XRFrame && XRFrame.prototype && !XRFrame.prototype.__patchedByNexus) {
      const originalGetPose = XRFrame.prototype.getPose;
      if (originalGetPose) {
        XRFrame.prototype.getPose = function (this: any, ...args: any[]) {
          try {
            return originalGetPose.apply(this, args);
          } catch (e: any) {
            // Fix for the Emulator extension bug: coordinateSystem._transformBasePoseMatrix is not a function
            if (e?.message?.includes("_transformBasePoseMatrix") || e?.message?.includes("coordinateSystem")) {
              return null;
            }
            throw e;
          }
        };
      }

      const originalGetJointPose = XRFrame.prototype.getJointPose;
      if (originalGetJointPose) {
        XRFrame.prototype.getJointPose = function (this: any, ...args: any[]) {
          try {
            return originalGetJointPose.apply(this, args);
          } catch (e: any) {
            if (e?.message?.includes("transform")) {
              return null;
            }
            throw e;
          }
        };
      }
      XRFrame.prototype.__patchedByNexus = true;
    }
  };
  patchXR();
}

// create XR store for v6 API with full hand tracking support
const store = createXRStore({
  controller: CustomController,
  hand: CustomHand,
});

export default function SceneWrapper() {
  const router = useRouter();

  return (
    <div style={{ width: "100vw", height: "100vh", background: "#020408", position: "relative" }}>
      <Canvas
        shadows
        camera={{ fov: 75, near: 0.01, far: 100 }}
        gl={{ antialias: true, toneMapping: 3 }}
        style={{ width: "100%", height: "100%" }}
      >
        <XR store={store}>
          <Suspense fallback={null}>
            <PhysicsWorld>
              
              <Lighting />
              <Room />
              <Tables />
              <InteractableCup />
              
              <PlayerController />
              <DesktopInteractions />
              <XRPlayer />
              <HandTracking />
              <VRInteractions />
            </PhysicsWorld>

            <Environment preset="apartment" background={false} />
            <fog attach="fog" args={["#080c14", 8, 22]} />
          </Suspense>
        </XR>
        {process.env.NODE_ENV === "development" && <Stats />}
      </Canvas>

      <HUD />

      {/* Control Buttons */}
      <div style={{ position: "absolute", top: "50px", left: "20px", display: "flex", gap: "10px", zIndex: 1000 }}>
        <button
          onClick={() => router.push("/")}
          style={{
            padding: "10px 20px",
            borderRadius: "8px",
            border: "1px solid rgba(0, 245, 255, 0.5)",
            background: "rgba(0, 0, 0, 0.5)",
            color: "#00f5ff",
            cursor: "pointer",
            backdropFilter: "blur(4px)",
            fontFamily: "Orbitron, sans-serif",
            fontSize: "12px"
          }}
        >
          BACK
        </button>

        <button
          onClick={() => store.enterVR()}
          style={{
            padding: "10px 20px",
            borderRadius: "8px",
            border: "1px solid rgba(139, 0, 255, 0.5)",
            background: "rgba(0, 0, 0, 0.5)",
            color: "#8b00ff",
            cursor: "pointer",
            backdropFilter: "blur(4px)",
            fontFamily: "Orbitron, sans-serif",
            fontSize: "12px",
            boxShadow: "0 0 15px rgba(139, 0, 255, 0.3)"
          }}
        >
          ENTER VR
        </button>
      </div>
    </div>
  );
}

```

---

## 📄 components\scene\Tables.tsx
```tsx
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

```

---

## 📄 components\scene\xr\HandTracking.tsx
```tsx
"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */

import { useXRInputSourceState } from "@react-three/xr";
import { useFrame } from "@react-three/fiber";
import { useStore } from "@/store/useStore";

const PINCH_THRESHOLD = 0.02; // 2cm

export default function HandTracking() {
  const leftHand = useXRInputSourceState("hand", "left");
  const rightHand = useXRInputSourceState("hand", "right");
  const { setLeftHandPinch, setRightHandPinch } = useStore();

  useFrame((state, _delta, frame) => {
    if (!frame) return;

    const xrFrame = frame as unknown as { 
      getJointPose: (joint: any, space: any) => any 
    };

    // Detect pinch for left hand
    if (leftHand?.inputSource?.hand) {
      const hand = leftHand.inputSource.hand;
      const thumb = hand.get("thumb-tip");
      const index = hand.get("index-finger-tip");
      
      if (thumb && index) {
        const referenceSpace = state.gl.xr.getReferenceSpace();
        if (referenceSpace) {
          const thumbPose = xrFrame.getJointPose?.(thumb, referenceSpace);
          const indexPose = xrFrame.getJointPose?.(index, referenceSpace);

          if (thumbPose && indexPose) {
            const t = thumbPose.transform.position;
            const i = indexPose.transform.position;
            const dist = Math.sqrt((t.x - i.x)**2 + (t.y - i.y)**2 + (t.z - i.z)**2);
            setLeftHandPinch(dist < PINCH_THRESHOLD);
          }
        }
      }
    }

    // Detect pinch for right hand
    if (rightHand?.inputSource?.hand) {
      const hand = rightHand.inputSource.hand;
      const thumb = hand.get("thumb-tip");
      const index = hand.get("index-finger-tip");
      
      if (thumb && index) {
        const referenceSpace = state.gl.xr.getReferenceSpace();
        if (referenceSpace) {
          const thumbPose = xrFrame.getJointPose?.(thumb, referenceSpace);
          const indexPose = xrFrame.getJointPose?.(index, referenceSpace);

          if (thumbPose && indexPose) {
            const t = thumbPose.transform.position;
            const i = indexPose.transform.position;
            const dist = Math.sqrt((t.x - i.x)**2 + (t.y - i.y)**2 + (t.z - i.z)**2);
            setRightHandPinch(dist < PINCH_THRESHOLD);
          }
        }
      }
    }
  });

  return null;
}

```

---

## 📄 components\scene\xr\InteractableCup.tsx
```tsx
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

```

---

## 📄 components\scene\xr\LaserPointer.tsx
```tsx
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

```

---

## 📄 components\scene\xr\PhysicsWorld.tsx
```tsx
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

```

---

## 📄 components\scene\xr\VRInteractions.tsx
```tsx
"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */

import { useFrame, useThree } from "@react-three/fiber";
import { useStore } from "@/store/useStore";
import { useXRInputSourceState } from "@react-three/xr";
import * as THREE from "three";
import { useMemo, useRef } from "react";

const INTERACTION_DISTANCE = 2.0;

export default function VRInteractions() {
  const { scene } = useThree();
  const { 
    heldObjectIdLeft, setHeldObjectIdLeft,
    heldObjectIdRight, setHeldObjectIdRight,
    setHoveredObjectIdLeft, setHoveredObjectIdRight,
    setInteractionState,
    leftHandPinch, rightHandPinch
  } = useStore();

  const leftController = useXRInputSourceState("controller", "left");
  const rightController = useXRInputSourceState("controller", "right");
  const leftHand = useXRInputSourceState("hand", "left");
  const rightHand = useXRInputSourceState("hand", "right");

  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const tempVec = useMemo(() => new THREE.Vector3(), []);
  const tempQuat = useMemo(() => new THREE.Quaternion(), []);
  const tempMatrix = useMemo(() => new THREE.Matrix4(), []);

  // Track buttons to detect transitions
  const leftTriggerPrev = useRef(false);
  const rightTriggerPrev = useRef(false);

  useFrame(() => {
    const processInput = (
      inputSource: any, 
      side: 'left' | 'right', 
      heldId: string | null, 
      setHeldId: (id: string | null) => void,
      setHoveredId: (id: string | null) => void,
      triggerPrev: React.MutableRefObject<boolean>
    ) => {
      if (!inputSource || !inputSource.object) return;

      const controller = inputSource.object as THREE.Object3D;
      const targetRay = controller.children.find(c => c.name === "target-ray-space") || controller;

      // 1. Handle Kinematic Follow if holding something
      if (heldId) {
        const object = scene.getObjectByName(heldId);
        if (object) {
          // Traverse to find group with rigidBody if not on object itself
          let rb = null;
          object.traverseAncestors((a) => { if (a.userData.rigidBody) rb = a.userData.rigidBody; });
          if (!rb) object.traverse((c) => { if (c.userData.rigidBody) rb = c.userData.rigidBody; });
          if (!rb && object.userData.rigidBody) rb = object.userData.rigidBody;
          
          if (rb) {
            tempMatrix.copy(targetRay.matrixWorld);
            tempVec.set(0, 0, -0.05).applyMatrix4(tempMatrix);
            tempQuat.setFromRotationMatrix(tempMatrix);
            
            rb.setNextKinematicTranslation(tempVec);
            rb.setNextKinematicRotation(tempQuat);
          }
        }
      }

      // 2. Raycasting for hover and pickup
      const isHand = !!inputSource.inputSource?.hand;
      const triggerPressed = (inputSource.gamepad?.["xr-standard-trigger"]?.value || 0) > 0.5 || 
                           (isHand && (side === 'left' ? leftHandPinch : rightHandPinch));
      
      const triggerJustPressed = triggerPressed && !triggerPrev.current;
      triggerPrev.current = triggerPressed;

      if (!heldId) {
        tempVec.set(0, 0, -1).applyQuaternion(targetRay.getWorldQuaternion(tempQuat));
        raycaster.set(targetRay.getWorldPosition(new THREE.Vector3()), tempVec);
        
        const intersects = raycaster.intersectObjects(scene.children, true);
        const interactable = intersects.find(i => {
          let curr: THREE.Object3D | null = i.object;
          while (curr) {
            if (curr.userData?.interactable) return true;
            curr = curr.parent;
          }
          return false;
        });

        if (interactable && interactable.distance < INTERACTION_DISTANCE) {
          let curr: THREE.Object3D | null = interactable.object;
          while (curr && !curr.userData?.interactable) curr = curr.parent;
          
          if (curr) {
            const id = curr.name || (curr as any).uuid;
            setHoveredId(id);
            setInteractionState("hovering");

            if (side === 'left' && triggerJustPressed) {
              setHeldId(id);
              setInteractionState("holding");
            }
          }
        } else {
          setHoveredId(null);
        }
      } else {
        // DROP requirement: RIGHT controller trigger
        if (side === 'right' && triggerJustPressed && heldObjectIdLeft) {
          setHeldObjectIdLeft(null);
          setHeldObjectIdRight(null);
          setInteractionState("dropping");
          setTimeout(() => setInteractionState("idle"), 500);
        }
      }
    };

    processInput(leftController || leftHand, 'left', heldObjectIdLeft, setHeldObjectIdLeft, setHoveredObjectIdLeft, leftTriggerPrev);
    processInput(rightController || rightHand, 'right', heldObjectIdRight, setHeldObjectIdRight, setHoveredObjectIdRight, rightTriggerPrev);
  });

  return null;
}

```

---

## 📄 components\scene\xr\XRHands.tsx
```tsx
"use client";

import { XRSpace, XRHandModel, XRControllerModel, useXRInputSourceStateContext } from "@react-three/xr";
import LaserPointer from "./LaserPointer";
import { useStore } from "@/store/useStore";

export function CustomHand() {
  const inputSourceState = useXRInputSourceStateContext("hand");
  const side = inputSourceState?.inputSource?.handedness;
  const { heldObjectIdLeft, heldObjectIdRight } = useStore();
  
  const isHolding = side === 'left' ? !!heldObjectIdLeft : !!heldObjectIdRight;

  return (
    <>
      <XRHandModel />
      <XRSpace space="target-ray-space">
        <LaserPointer active={!isHolding} color={side === 'left' ? "#00f5ff" : "#8b00ff"} />
      </XRSpace>
    </>
  );
}

export function CustomController() {
  const inputSourceState = useXRInputSourceStateContext("controller");
  const side = inputSourceState?.inputSource?.handedness;
  const { heldObjectIdLeft, heldObjectIdRight } = useStore();

  const isHolding = side === 'left' ? !!heldObjectIdLeft : !!heldObjectIdRight;

  return (
    <>
      <XRControllerModel />
      <XRSpace space="target-ray-space">
        <LaserPointer active={!isHolding} color={side === 'left' ? "#00f5ff" : "#8b00ff"} />
      </XRSpace>
    </>
  );
}

```

---

## 📄 components\scene\xr\XRPlayer.tsx
```tsx
"use client";

import { useXR, XROrigin, useXRInputSourceState } from "@react-three/xr";
import { useFrame, useThree } from "@react-three/fiber";
import { useRef, useMemo } from "react";
import * as THREE from "three";
import { RigidBody, RapierRigidBody, CapsuleCollider } from "@react-three/rapier";

export default function XRPlayer() {
  const isPresenting = useXR((state) => state.session != null);
  const leftController = useXRInputSourceState("controller", "left");
  const rightController = useXRInputSourceState("controller", "right");
  const { camera } = useThree();
  
  const originRef = useRef<THREE.Group>(null!);
  const rigidBodyRef = useRef<RapierRigidBody>(null!);
  
  const snapTurnReady = useRef(false);
  const tempVec = useMemo(() => new THREE.Vector3(), []);
  const moveVec = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    if (!isPresenting || !rigidBodyRef.current) return;

    // --- Locomotion (Left Stick) ---
    if (leftController?.gamepad) {
      const thumbstick = leftController.gamepad["xr-standard-thumbstick"];
      if (thumbstick) {
        const x = thumbstick.xAxis || 0;
        const y = thumbstick.yAxis || 0;

        if (Math.abs(x) > 0.1 || Math.abs(y) > 0.1) {
          const speed = 3.0;
          
          // Move relative to camera orientation
          const forward = tempVec.set(0, 0, -1).applyQuaternion(camera.quaternion);
          forward.y = 0;
          forward.normalize();
          
          const right = tempVec.set(1, 0, 0).applyQuaternion(camera.quaternion);
          right.y = 0;
          right.normalize();

          moveVec.set(0, 0, 0);
          moveVec.addScaledVector(right, x * speed);
          moveVec.addScaledVector(forward, -y * speed);
          
          // Apply velocity to rigid body for collision-aware movement
          rigidBodyRef.current.setLinvel({ x: moveVec.x, y: 0, z: moveVec.z }, true);
        } else {
          rigidBodyRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
        }
      }
    }

    // --- Snap Turn (Right Stick) ---
    if (rightController?.gamepad) {
      const thumbstick = rightController.gamepad["xr-standard-thumbstick"];
      if (thumbstick) {
        const x = thumbstick.xAxis || 0;
        if (Math.abs(x) > 0.5) {
          if (!snapTurnReady.current) {
            const angle = x > 0 ? -Math.PI / 4 : Math.PI / 4;
            
            // Rotate the origin around the camera position
            const cameraWorldPos = camera.getWorldPosition(new THREE.Vector3());
            const originWorldPos = originRef.current.position.clone();
            
            const offset = originWorldPos.sub(cameraWorldPos);
            offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), angle);
            
            originRef.current.position.copy(cameraWorldPos).add(offset);
            originRef.current.rotateY(angle);
            
            snapTurnReady.current = true;
          }
        } else {
          snapTurnReady.current = false;
        }
      }
    }

    // Sync origin position with rigid body position
    // The RigidBody is the "collider" that follows the camera or vice versa.
    // In VR, the camera follows the HMD. We want the origin to follow the RigidBody.
    const rbPos = rigidBodyRef.current.translation();
    originRef.current.position.x = rbPos.x - (camera.position.x - originRef.current.position.x);
    originRef.current.position.z = rbPos.z - (camera.position.z - originRef.current.position.z);
  });

  if (!isPresenting) return null;

  return (
    <>
      <XROrigin ref={originRef} />
      <RigidBody 
        ref={rigidBodyRef} 
        type="dynamic" 
        colliders={false} 
        enabledRotations={[false, false, false]}
        position={[0, 1, 2]}
      >
        <CapsuleCollider args={[0.6, 0.3]} />
      </RigidBody>
    </>
  );
}

```

---

## 📄 components\ui\InteractionPrompt.tsx
```tsx
'use client'

import { useStore } from '@/store/useStore'

export default function InteractionPrompt() {
  const { prompt, vrSessionActive } = useStore()



  if (vrSessionActive || !prompt.visible || !prompt.action) return null
  const configs = {
    pickup: {
      icon: '🖱',
      mouse: 'Left Click',
      label: 'to Pick Up',
      color: '#00f5ff',
    },
    place: {
      icon: '🖱',
      mouse: 'Right Click',
      label: 'to Place',
      color: '#00ff88',
    },
    drop: {
      icon: '🖱',
      mouse: 'Right Click',
      label: 'to Drop',
      color: '#ff8800',
    },
  }

  const cfg = configs[prompt.action]

  return (
    <>
      <style>{`
        @keyframes prompt-in {
          from { opacity: 0; transform: translateX(-50%) translateY(8px); }
          to   { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
        @keyframes prompt-pulse {
          0%, 100% { box-shadow: 0 0 12px ${cfg.color}44; }
          50%       { box-shadow: 0 0 22px ${cfg.color}88; }
        }
      `}</style>

      <div
        style={{
          position: 'fixed',
          bottom: '10%',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          padding: '0.6rem 1.4rem',
          background: 'rgba(2, 8, 18, 0.88)',
          border: `1px solid ${cfg.color}55`,
          borderRadius: '3px',
          backdropFilter: 'blur(16px)',
          animation: 'prompt-in 0.25s ease, prompt-pulse 2s ease-in-out infinite',
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        {/* Mouse icon */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <div
            style={{
              width: 20,
              height: 28,
              border: `1.5px solid ${cfg.color}`,
              borderRadius: '10px',
              position: 'relative',
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            {/* Mouse click indicator */}
            <div
              style={{
                position: 'absolute',
                top: 4,
                width: 6,
                height: 6,
                borderRadius: '50%',
                background: cfg.color,
                boxShadow: `0 0 6px ${cfg.color}`,
                animation: 'scanline 1s ease-in-out infinite',
                left: prompt.action === 'pickup' ? '2px' : '10px',
              }}
            />
            {/* Scroll wheel */}
            <div
              style={{
                position: 'absolute',
                top: 6,
                width: 3,
                height: 8,
                borderRadius: 2,
                background: cfg.color + '66',
                left: '50%',
                transform: 'translateX(-50%)',
              }}
            />
          </div>
        </div>

        {/* Text */}
        <div>
          <div
            style={{
              fontFamily: 'Orbitron, monospace',
              fontSize: '0.65rem',
              color: cfg.color,
              letterSpacing: '0.12em',
              fontWeight: 700,
            }}
          >
            {cfg.mouse}
          </div>
          <div
            style={{
              fontFamily: 'Rajdhani, sans-serif',
              fontSize: '0.8rem',
              color: 'rgba(200, 230, 255, 0.7)',
              letterSpacing: '0.08em',
              marginTop: 1,
            }}
          >
            {cfg.label}
          </div>
        </div>
      </div>
    </>
  )
}
```

---

## 📄 app\globals.css
```css
@import "tailwindcss";

:root {
  --background: #ffffff;
  --foreground: #171717;
  --neon-cyan: #00f5ff;
  --neon-blue: #0080ff;
  --neon-purple: #8b00ff;
  --dark-bg: #020408;
  --panel-bg: rgba(4, 14, 28, 0.85);
  --glass-border: rgba(0, 245, 255, 0.15);
  --text-primary: #e0f4ff;
  --text-dim: rgba(180, 220, 255, 0.55);
  --font-display: "Orbitron", monospace;
  --font-body: "Rajdhani", sans-serif;
}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --font-sans: var(--font-geist-sans);
  --font-mono: var(--font-geist-mono);
}

@media (prefers-color-scheme: dark) {
  :root {
    --background: #0a0a0a;
    --foreground: #ededed;
  }
}

body {
  background: var(--background);
  color: var(--foreground);
  font-family: Arial, Helvetica, sans-serif;
}

html, body {
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: var(--dark-bg);
  color: var(--text-primary);
  font-family: var(--font-body);
  -webkit-font-smoothing: antialiased;
}

canvas {
  display: block;
}

::selection {
  background: rgba(0, 245, 255, 0.25);
}

::-webkit-scrollbar {
  width: 4px;
}

::-webkit-scrollbar-track {
  background: var(--dark-bg);
}

::-webkit-scrollbar-thumb {
  background: var(--neon-cyan);
  border-radius: 2px;
}
```

---

## 📄 app\layout.tsx
```tsx
import type { Metadata } from "next";
import "./globals.css";


export const metadata: Metadata = {
  title: "VR Training Simulator",
  description: "Immersive 3D/VR Training Environment",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;700;900&family=Rajdhani:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

```

---

## 📄 app\page.tsx
```tsx
'use client'

import dynamic from 'next/dynamic'

const LandingPage = dynamic(() => import('@/components/landing/LandingPage'), {
  ssr: false,
})

export default function Home() {
  return <LandingPage />
}
```

---

## 📄 app\scene\page.tsx
```tsx
'use client'

import dynamic from 'next/dynamic'

const SceneWrapper = dynamic(
  () => import('@/components/scene/SceneWrapper'),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          width: '100vw',
          height: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#020408',
          color: '#00f5ff',
          fontFamily: 'Orbitron, monospace',
          fontSize: '1.2rem',
          letterSpacing: '0.2em',
        }}
      >
        INITIALIZING ENVIRONMENT...
      </div>
    ),
  }
)

export default function ScenePage() {
  return <SceneWrapper />
}
```

---

## 📄 package.json
```json
{
  "name": "3d-vr-training",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint"
  },
  "dependencies": {
    "@react-three/drei": "^10.7.7",
    "@react-three/fiber": "^9.6.1",
    "@react-three/rapier": "1.5.0",
    "@react-three/xr": "^6.6.20",
    "framer-motion": "^11.11.17",
    "next": "15.5.18",
    "react": "19.2.6",
    "react-dom": "19.2.6",
    "three": "0.169.0",
    "zustand": "^5.0.8"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4",
    "@types/node": "^20",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "@types/three": "^0.184.1",
    "eslint": "^9",
    "eslint-config-next": "16.2.6",
    "tailwindcss": "^4",
    "typescript": "^5"
  }
}

```
