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