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