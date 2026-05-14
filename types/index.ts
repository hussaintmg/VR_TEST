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
