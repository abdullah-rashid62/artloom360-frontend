// GalleryExperience.jsx
import React, { Suspense, useCallback, useState } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import GalleryModel from "./GalleryModel";
import FirstPersonController from "./FirstPersonController";
import PlacedArtwork from "./PlacedArtwork";
import { ContactShadows } from "@react-three/drei";
import GalleryWithBounds from "./GalleryWithBounds";

export default function GalleryExperience({
  mode, // "place" | "navigate" | "public" (you can extend if you like)
  selectedArtwork,
  placements,
  selectedPlacementId,
  onPlacementsChange,
  onSelectPlacement,
}) {
  const isPublic = mode === "public";
  const isPlaceMode = mode === "place";
  const [bounds, setBounds] = useState(null);

  const handleBoundsReady = useCallback((box) => {
    setBounds((prev) => {
      return prev || box;
    });
  }, []);

  // Click wall → place artwork (editor only, in "place" mode)
  const handleWallClick = useCallback(
    (e) => {
      // 🔒 public mode OR non-place modes: do nothing
      if (!isPlaceMode) return;
      if (!selectedArtwork) return;
      if (!onPlacementsChange) return;

      e.stopPropagation();

      const point = e.point.clone();
      const normal = e.face.normal
        .clone()
        .transformDirection(e.object.matrixWorld)
        .normalize();

      const OFFSET = 0.05;
      const position = point.clone().add(normal.clone().multiplyScalar(OFFSET));

      const tmp = new THREE.Object3D();
      tmp.position.copy(position);
      tmp.lookAt(position.clone().add(normal));
      const rotation = tmp.rotation.clone();

      const newPlacement = {
        id: crypto.randomUUID(),
        artworkId: selectedArtwork.id,
        artworkTitle: selectedArtwork.title,
        imageUrl: selectedArtwork.imageUrl,
        width: selectedArtwork.width,
        height: selectedArtwork.height,
        position: [position.x, position.y, position.z],
        rotation: [rotation.x, rotation.y, rotation.z],
        normal: [normal.x, normal.y, normal.z],

        frameBorder: 0.05,
        frameDepth: 0.03,
        frameColor: "#ffffff",
      };

      onPlacementsChange([...placements, newPlacement]);
      onSelectPlacement?.(newPlacement.id);
    },
    [
      isPlaceMode,
      selectedArtwork,
      placements,
      onPlacementsChange,
      onSelectPlacement,
    ]
  );

  // Click artwork → select / deselect
  const handleArtworkClick = useCallback(
    (id) => {
      if (selectedPlacementId === id) {
        onSelectPlacement?.(null);
      } else {
        onSelectPlacement?.(id);
      }
    },
    [selectedPlacementId, onSelectPlacement]
  );

  return (
    <div className="relative w-full h-full">
      {/* Controls overlay */}
      <div className="absolute top-3 left-3 z-10 text-white text-xs font-sans bg-black/40 px-3 py-2 rounded-lg space-y-0.5">
        <div className="font-semibold tracking-wide uppercase text-[10px] text-slate-300">
          Controls
        </div>

        {isPublic ? (
          <>
            <div>Drag left / right to look around.</div>
            <div>Arrow keys (or WASD) to move.</div>
            <div>Click an artwork to see its details.</div>
          </>
        ) : (
          <>
            <div>Drag left / right to look around.</div>
            <div>W A S D or arrow keys to move.</div>
            <div>Click wall while in “Place” mode to hang artwork.</div>
            <div>Click artwork to select. Use arrows to nudge.</div>
          </>
        )}
      </div>

      <Canvas
        className="w-full h-full"
        camera={{ position: [0, 2.2, 5], fov: 60 }}
      >
        <color attach="background" args={["#111111"]} />
        <ambientLight intensity={0.5} />

        {bounds && (
          <>
            {/* Key light: above and slightly towards one corner */}
            {/* <directionalLight
              position={[bounds.max.x, bounds.max.y + 3, bounds.max.z]}
              intensity={1.2}
              castShadow
              shadow-mapSize-width={1024}
              shadow-mapSize-height={1024}
              shadow-camera-near={1}
              shadow-camera-far={30}
            /> */}

            {/* Fill light: opposite corner, softer */}
            {/* <directionalLight
              position={[bounds.min.x, bounds.max.y + 2, bounds.min.z]}
              intensity={0.6}
              castShadow
            /> */}

            {/* Contact shadows centered on the floor */}
          </>
        )}
        <GalleryWithBounds onBoundsReady={handleBoundsReady} />
        <Suspense fallback={null}>
          {/* In public mode we still render the model, but we don't need wall clicks */}
          <GalleryModel
            onWallClick={isPlaceMode ? handleWallClick : undefined}
          />

          {placements.map((placement) => (
            <PlacedArtwork
              key={placement.id}
              placement={placement}
              selected={placement.id === selectedPlacementId}
              onClick={() => handleArtworkClick(placement.id)}
            />
          ))}
        </Suspense>

        {/* If you add allowWASD to FirstPersonController, you can do:
            <FirstPersonController allowWASD={!isPublic} /> */}
        <FirstPersonController bounds={bounds} />
      </Canvas>
    </div>
  );
}
