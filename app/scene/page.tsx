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