import { create } from 'zustand'
import type { ControlMode, InteractionState, InteractionPromptData } from '@/types'

interface AppState {
  controlMode: ControlMode
  setControlMode: (mode: ControlMode) => void

  interactionState: InteractionState
  setInteractionState: (state: InteractionState) => void

  isHoldingCup: boolean
  setIsHoldingCup: (val: boolean) => void

  cupOnTable: 'left' | 'right' | 'floor'
  setCupOnTable: (table: 'left' | 'right' | 'floor') => void

  isHoveringTable: boolean
  setIsHoveringTable: (val: boolean) => void

  isHoveringCup: boolean
  setIsHoveringCup: (val: boolean) => void

  prompt: InteractionPromptData
  setPrompt: (data: InteractionPromptData) => void

  vrSessionActive: boolean
  setVrSessionActive: (val: boolean) => void
}

export const useStore = create<AppState>((set) => ({
  controlMode: null,
  setControlMode: (mode) => set({ controlMode: mode }),

  interactionState: 'idle',
  setInteractionState: (state) => set({ interactionState: state }),

  isHoldingCup: false,
  setIsHoldingCup: (val) => set({ isHoldingCup: val }),

  cupOnTable: 'left',
  setCupOnTable: (table) => set({ cupOnTable: table }),

  isHoveringTable: false,
  setIsHoveringTable: (val) => set({ isHoveringTable: val }),

  isHoveringCup: false,
  setIsHoveringCup: (val) => set({ isHoveringCup: val }),

  prompt: { visible: false, action: null },
  setPrompt: (data) => set({ prompt: data }),

  vrSessionActive: false,
  setVrSessionActive: (val) => set({ vrSessionActive: val }),
}))