import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

/**
 * Exports any Three.js Object3D (such as the active player car) to a binary `.glb` file
 * using Three.js's built-in GLTFExporter with zero external network calls.
 */
export function exportObjectToGlb(object: THREE.Object3D, fileName: string): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const exporter = new GLTFExporter();
      exporter.parse(
        object,
        (result) => {
          if (result instanceof ArrayBuffer) {
            const blob = new Blob([result], { type: 'model/gltf-binary' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = fileName.endsWith('.glb') ? fileName : `${fileName}.glb`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.setTimeout(() => URL.revokeObjectURL(url), 1000);
            resolve(true);
          } else {
            resolve(false);
          }
        },
        () => resolve(false),
        { binary: true },
      );
    } catch {
      resolve(false);
    }
  });
}
