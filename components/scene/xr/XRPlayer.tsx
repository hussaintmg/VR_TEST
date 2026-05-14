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
