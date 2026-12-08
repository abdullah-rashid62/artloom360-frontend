import GalleryModel from "./GalleryModel";
import * as THREE from "three";

import { useRef, useLayoutEffect } from "react";
export default function GalleryWithBounds({ onBoundsReady, ...props }) {
  const ref = useRef();

  useLayoutEffect(() => {
    if (!ref.current) return;

    // Compute bounding box of the whole gallery
    const box = new THREE.Box3().setFromObject(ref.current);

    // Notify parent with the box
    onBoundsReady(box);

    // For debugging in console
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    console.log("Gallery bounds:", box.min, box.max);
    console.log("Gallery size:", size);
    console.log("Gallery center:", center);
  }, [onBoundsReady]);

  return (
    <group ref={ref}>
      <GalleryModel {...props} />
    </group>
  );
}
