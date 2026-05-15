export type ControlMode = 'keyboard' | 'vr' | null

export type InteractionState =
  | 'idle'
  | 'hovering'
  | 'pickingUp'
  | 'holding'
  | 'placing'
  | 'dropping'

export interface InteractionPromptData {
  visible: boolean
  action: 'pickup' | 'place' | 'drop' | null
  position?: { x: number; y: number }
}

export interface PhysicsBodyRef {
  setLinvel: (vel: { x: number; y: number; z: number }, wake: boolean) => void
  setAngvel: (vel: { x: number; y: number; z: number }, wake: boolean) => void
  setTranslation: (pos: { x: number; y: number; z: number }, wake: boolean) => void
  translation: () => { x: number; y: number; z: number }
}