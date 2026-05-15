'use client'

import { useStore } from '@/store/useStore'
import InteractionPrompt from '@/components/ui/InteractionPrompt'

interface HUDProps {
  pointerLocked: boolean
}

export default function HUD({ pointerLocked }: HUDProps) {
  const { controlMode, vrSessionActive } = useStore()
  const isKeyboard = controlMode === 'keyboard'

  return (
    <>
      <style>{`
        @keyframes hud-fade-in {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes pulse-dot {
          0%, 100% { opacity: 0.4; box-shadow: 0 0 4px #00f5ff; }
          50%       { opacity: 1;   box-shadow: 0 0 10px #00f5ff; }
        }
        @keyframes blink-border {
          0%, 100% { border-color: rgba(0,245,255,0.25); }
          50%       { border-color: rgba(0,245,255,0.65); }
        }
      `}</style>

      {/* ── Click-to-start overlay (keyboard, not locked) ── */}
      {isKeyboard && !pointerLocked && !vrSessionActive && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(2, 4, 8, 0.72)',
            backdropFilter: 'blur(6px)',
            zIndex: 800,
            animation: 'hud-fade-in 0.4s ease',
            pointerEvents: 'none',
            gap: '1.2rem',
          }}
        >
          {/* Animated border box */}
          <div
            style={{
              padding: '2rem 3rem',
              border: '1px solid rgba(0,245,255,0.25)',
              borderRadius: '4px',
              textAlign: 'center',
              animation: 'blink-border 2s ease-in-out infinite',
              background: 'rgba(0,10,20,0.5)',
            }}
          >
            <div
              style={{
                fontFamily: 'Orbitron, monospace',
                fontSize: 'clamp(1rem, 3vw, 1.5rem)',
                color: '#00f5ff',
                letterSpacing: '0.2em',
                fontWeight: 700,
                marginBottom: '0.5rem',
              }}
            >
              CLICK TO START
            </div>
            <div
              style={{
                fontFamily: 'Rajdhani, sans-serif',
                fontSize: '0.9rem',
                color: 'rgba(160,210,240,0.55)',
                letterSpacing: '0.1em',
              }}
            >
              Click anywhere on screen to access controls
            </div>
          </div>

          {/* Controls legend */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.4rem',
              textAlign: 'center',
            }}
          >
            {[
              ['W A S D', 'Move'],
              ['Mouse', 'Look around'],
              ['Left Click', 'Pick up cup'],
              ['Right Click', 'Drop / Place'],
              ['ESC', 'Release mouse'],
            ].map(([key, desc]) => (
              <div
                key={key}
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: '0.75rem',
                  fontFamily: 'Rajdhani, sans-serif',
                  fontSize: '0.8rem',
                  color: 'rgba(140,190,220,0.5)',
                  letterSpacing: '0.08em',
                }}
              >
                <span
                  style={{
                    fontFamily: 'Orbitron, monospace',
                    fontSize: '0.65rem',
                    color: '#00f5ff',
                    background: 'rgba(0,245,255,0.08)',
                    border: '1px solid rgba(0,245,255,0.2)',
                    borderRadius: '2px',
                    padding: '0.1rem 0.5rem',
                    minWidth: 80,
                    textAlign: 'center',
                  }}
                >
                  {key}
                </span>
                <span>{desc}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Crosshair (locked only) ── */}
      {isKeyboard && pointerLocked && !vrSessionActive && (
        <div
          style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 18,
            height: 18,
            pointerEvents: 'none',
            zIndex: 500,
            animation: 'hud-fade-in 0.3s ease',
          }}
        >
          <div style={{
            position: 'absolute', top: '50%', left: 0, right: 0,
            height: 1, background: 'rgba(255,255,255,0.65)',
            transform: 'translateY(-50%)',
          }} />
          <div style={{
            position: 'absolute', left: '50%', top: 0, bottom: 0,
            width: 1, background: 'rgba(255,255,255,0.65)',
            transform: 'translateX(-50%)',
          }} />
          <div style={{
            position: 'absolute', top: '50%', left: '50%',
            width: 3, height: 3, borderRadius: '50%',
            background: '#00f5ff',
            transform: 'translate(-50%, -50%)',
            boxShadow: '0 0 6px #00f5ff',
            animation: 'pulse-dot 2s ease-in-out infinite',
          }} />
        </div>
      )}

      {/* ── Bottom hint (locked state) ── */}
      {isKeyboard && pointerLocked && !vrSessionActive && (
        <div
          style={{
            position: 'fixed',
            bottom: 20,
            left: '50%',
            transform: 'translateX(-50%)',
            fontFamily: 'Rajdhani, sans-serif',
            fontSize: '0.7rem',
            color: 'rgba(120,170,200,0.3)',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            pointerEvents: 'none',
            zIndex: 500,
            whiteSpace: 'nowrap',
          }}
        >
          ESC to release mouse
        </div>
      )}

      {/* ── Mode badge ── */}
      {!vrSessionActive && (
        <div
          style={{
            position: 'fixed',
            top: 16,
            right: 20,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontFamily: 'Orbitron, monospace',
            fontSize: '0.55rem',
            color: 'rgba(0,245,255,0.35)',
            letterSpacing: '0.15em',
            pointerEvents: 'none',
            zIndex: 500,
          }}
        >
          <span style={{
            width: 5, height: 5, borderRadius: '50%',
            background: '#00f5ff',
            animation: 'pulse-dot 2s ease-in-out infinite',
          }} />
          {isKeyboard ? 'DESKTOP MODE' : 'VR READY'}
        </div>
      )}

      {/* ── Interaction prompt ── */}
      {pointerLocked && <InteractionPrompt />}
    </>
  )
}