// FirstPersonController.jsx
import React, { useEffect, useRef } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import * as THREE from "three";

// ---- CONFIG: tweak these for your gallery ----

// Outer room bounds (XZ plane)
const ROOM_BOUNDS = {
  minX: -8,
  maxX: 8,
  minZ: -12,
  maxZ: 6,
};

// Player collision radius
const PLAYER_RADIUS = 0.5;

// Optional: internal walls as rectangles
// (you can start with [] and add later)
const WALLS = [
  // example wall in the middle:
  // { minX: -1, maxX: 1, minZ: -2, maxZ: -1 },
];

function clampToRoom(pos) {
  const clamped = pos.clone();
  clamped.x = Math.max(
    ROOM_BOUNDS.minX + PLAYER_RADIUS,
    Math.min(ROOM_BOUNDS.maxX - PLAYER_RADIUS, clamped.x)
  );
  clamped.z = Math.max(
    ROOM_BOUNDS.minZ + PLAYER_RADIUS,
    Math.min(ROOM_BOUNDS.maxZ - PLAYER_RADIUS, clamped.z)
  );
  return clamped;
}

// circle (player) vs rectangle (wall) collision on XZ
function collidesWithRect(pos, rect, radius) {
  const closestX = Math.max(rect.minX, Math.min(pos.x, rect.maxX));
  const closestZ = Math.max(rect.minZ, Math.min(pos.z, rect.maxZ));

  const dx = pos.x - closestX;
  const dz = pos.z - closestZ;
  const distSq = dx * dx + dz * dz;

  return distSq < radius * radius;
}

function collidesWithAnyWall(pos) {
  for (const wall of WALLS) {
    if (collidesWithRect(pos, wall, PLAYER_RADIUS)) return true;
  }
  return false;
}

export default function FirstPersonController() {
  const { camera, gl } = useThree();

  const yaw = useRef(0); // horizontal angle
  const isDragging = useRef(false);
  const lastX = useRef(0);

  const keys = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
  });

  // Set initial camera orientation/height
  useEffect(() => {
    camera.rotation.set(0, yaw.current, 0);
    camera.position.y = 2.2; // eye height
  }, [camera]);

  useEffect(() => {
    // ----- Mouse drag to rotate left/right -----
    const handleMouseDown = (e) => {
      if (e.button !== 0) return; // left mouse button only
      isDragging.current = true;
      lastX.current = e.clientX;
    };

    const handleMouseUp = () => {
      isDragging.current = false;
    };

    const handleMouseMove = (e) => {
      if (!isDragging.current) return;
      const deltaX = e.clientX - lastX.current;
      lastX.current = e.clientX;

      const sensitivity = 0.002;
      yaw.current -= deltaX * sensitivity; // rotate horizontally
    };

    const dom = gl.domElement;
    dom.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mouseup", handleMouseUp);
    window.addEventListener("mousemove", handleMouseMove);

    // ----- Keyboard movement (WASD / Arrows) -----
    const handleKeyDown = (e) => {
      switch (e.code) {
        case "KeyW":
        case "ArrowUp":
          keys.current.forward = true;
          break;
        case "KeyS":
        case "ArrowDown":
          keys.current.backward = true;
          break;
        case "KeyA":
        case "ArrowLeft":
          keys.current.left = true;
          break;
        case "KeyD":
        case "ArrowRight":
          keys.current.right = true;
          break;
        default:
          break;
      }
    };

    const handleKeyUp = (e) => {
      switch (e.code) {
        case "KeyW":
        case "ArrowUp":
          keys.current.forward = false;
          break;
        case "KeyS":
        case "ArrowDown":
          keys.current.backward = false;
          break;
        case "KeyA":
        case "ArrowLeft":
          keys.current.left = false;
          break;
        case "KeyD":
        case "ArrowRight":
          keys.current.right = false;
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      dom.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [gl]);

  useFrame((_, delta) => {
    const speed = 6; // movement speed
    const PITCH = 0.03; // tiny tilt if you like (or 0)

    // Apply rotation (fixed pitch + yaw)
    camera.rotation.set(PITCH, yaw.current, 0);

    const moveX = (keys.current.right ? 1 : 0) - (keys.current.left ? 1 : 0);
    const moveZ =
      (keys.current.forward ? 1 : 0) - (keys.current.backward ? 1 : 0);

    if (moveX === 0 && moveZ === 0) return;

    const len = Math.hypot(moveX, moveZ);
    const localX = moveX / len;
    const localZ = moveZ / len;

    const forward = new THREE.Vector3(
      Math.sin(yaw.current),
      0,
      -Math.cos(yaw.current)
    );
    const right = new THREE.Vector3().crossVectors(
      forward,
      new THREE.Vector3(0, 1, 0)
    );

    const moveDir = new THREE.Vector3()
      .addScaledVector(right, localX)
      .addScaledVector(forward, localZ)
      .normalize()
      .multiplyScalar(speed * delta);

    // ---- COLLISION CHECK ----
    const currentPos = camera.position.clone();
    let nextPos = currentPos.clone().add(moveDir);

    // Keep inside outer room
    nextPos = clampToRoom(nextPos);

    // If collides with any internal wall, cancel move
    if (collidesWithAnyWall(nextPos)) {
      return;
    }

    // Apply final position
    camera.position.copy(nextPos);
  });

  return null;
}
