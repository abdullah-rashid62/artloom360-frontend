// GalleryModel.jsx
import React, { useCallback } from "react";
import { useGLTF } from "@react-three/drei";

export default function GalleryModel({ onWallClick, ...props }) {
  const { nodes, materials } = useGLTF("/abdullah_night.glb");

  const handleWallMeshClick = useCallback(
    (e) => {
      if (!onWallClick) return;

      e.stopPropagation();

      // World-space normal of the clicked face
      const normal = e.face.normal
        .clone()
        .transformDirection(e.object.matrixWorld)
        .normalize();

      console.log("Clicked normal:", normal);

      // Ignore floor/ceiling: walls have normal.y ≈ 0
      if (Math.abs(normal.y) > 0.5) return;

      onWallClick(e);
    },
    [onWallClick]
  );

  return (
    <group {...props} dispose={null}>
      {/* Main gallery mesh (walls / floor / ceiling baked) */}
      <mesh
        castShadow
        receiveShadow
        geometry={nodes.Object_4.geometry}
        material={materials.Gallery_Baked}
        onClick={handleWallMeshClick}
      />

      {/* Emissive environment / lights */}
      <mesh
        castShadow
        receiveShadow
        geometry={nodes.Object_5.geometry}
        material={materials.Emission_Env}
      />
    </group>
  );
}

useGLTF.preload("/abdullah_night.glb");
