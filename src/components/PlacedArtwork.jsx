// PlacedArtwork.jsx
import React, { useMemo } from "react";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";

export default function PlacedArtwork({ placement, selected, onClick }) {
  const {
    imageUrl,
    width,
    height,
    frameDepth = 0.03, // Z thickness of frame
    frameBorder = 0.05, // border width around art
    frameColor = "#ffffff",
    position,
    rotation,
  } = placement;

  const texture = useTexture(imageUrl);

  // Overall frame dimensions (outer size)
  const frameWidth = width + frameBorder * 2;
  const frameHeight = height + frameBorder * 2;

  // 🔹 Beveled frame shape (a rectangular ring: outer rect with inner hole)
  const frameShape = useMemo(() => {
    const outerW = frameWidth;
    const outerH = frameHeight;
    const innerW = width;
    const innerH = height;

    const shape = new THREE.Shape();

    const oW2 = outerW / 2;
    const oH2 = outerH / 2;

    // Outer rectangle (counter-clockwise)
    shape.moveTo(-oW2, -oH2);
    shape.lineTo(oW2, -oH2);
    shape.lineTo(oW2, oH2);
    shape.lineTo(-oW2, oH2);
    shape.lineTo(-oW2, -oH2);

    // Inner rectangle hole (clockwise)
    const iW2 = innerW / 2;
    const iH2 = innerH / 2;
    const hole = new THREE.Path();
    hole.moveTo(-iW2, -iH2);
    hole.lineTo(-iW2, iH2);
    hole.lineTo(iW2, iH2);
    hole.lineTo(iW2, -iH2);
    hole.lineTo(-iW2, -iH2);

    shape.holes.push(hole);

    return shape;
  }, [frameWidth, frameHeight, width, height]);

  const scale = selected ? 1.03 : 1;
  const finalFrameColor = frameColor; // gold highlight on select

  const handleClick = (e) => {
    e.stopPropagation();
    onClick?.();
  };

  return (
    <group
      position={position}
      rotation={rotation}
      scale={scale}
      onClick={handleClick}
    >
      {/* 🖼 Beveled frame */}
      <mesh castShadow>
        <extrudeGeometry
          args={[
            frameShape,
            {
              depth: frameDepth, // how thick it is in Z
              bevelEnabled: true,
              bevelSize: 0.005, // how wide the bevel is
              bevelThickness: 0.01, // how “tall” the bevel is
              bevelSegments: 2,
            },
          ]}
        />
        <meshStandardMaterial
          color={finalFrameColor}
          metalness={0.2}
          roughness={0.4}
        />
      </mesh>

      {/* 📄 Artwork plane slightly in front of frame */}
      <mesh position={[0, 0, frameDepth / 2 + 0.001]} castShadow>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial map={texture} />
      </mesh>
    </group>
  );
}
