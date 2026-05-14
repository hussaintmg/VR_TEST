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