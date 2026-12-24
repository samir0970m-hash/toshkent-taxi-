import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { CharacterGender } from '../game/profileRules';
import { buildRiggedCharacter, type RiggedAnimName } from '../game/riggedCharacter';

interface CharacterPreview3DProps {
  gender: CharacterGender;
  anim?: RiggedAnimName;
  active?: boolean;
  height?: number;
}

export function CharacterPreview3D({
  gender,
  anim = 'Walk',
  active = false,
  height = 240,
}: CharacterPreview3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const w = mount.clientWidth || 220;
    const h = height;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 40);
    camera.position.set(0, 1.15, 3.6);
    camera.lookAt(0, 0.95, 0);

    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 1.35);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffffff, 1.5);
    key.position.set(3, 5, 4);
    scene.add(key);
    const rim = new THREE.DirectionalLight(active ? 0x38bdf8 : 0xfacc15, active ? 1.8 : 0.7);
    rim.position.set(-3, 2.5, -3);
    scene.add(rim);

    // Subtle neon turntable pedestal
    const ringGeo = new THREE.RingGeometry(0.68, 0.76, 36);
    const ringMat = new THREE.MeshBasicMaterial({
      color: active ? 0x38bdf8 : gender === 'female' ? 0xf472b6 : 0xfacc15,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: active ? 0.9 : 0.45,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02;
    scene.add(ring);

    const character = buildRiggedCharacter(gender);
    character.play(anim, 0);
    scene.add(character.root);

    let rafId = 0;
    let last = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt;
      character.update(dt);
      character.root.rotation.y = Math.sin(elapsed * 0.75) * 0.52 + (active ? elapsed * 0.35 : 0);
      ring.material.opacity = active ? 0.65 + Math.sin(elapsed * 3.5) * 0.25 : 0.4;
      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      character.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [gender, anim, active, height]);

  return (
    <div
      ref={mountRef}
      style={{ height }}
      className="w-full overflow-hidden rounded-xl"
    />
  );
}
