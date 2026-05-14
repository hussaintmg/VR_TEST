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
