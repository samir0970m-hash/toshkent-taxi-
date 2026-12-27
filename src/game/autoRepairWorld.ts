import * as THREE from 'three';
import { AUTO_REPAIR_ZONE, type RepairPhase } from './damageAndRepairRules';
import type { BuildingCollider, TimeOfDay } from './types';

export interface AutoRepairWorldHandle {
  group: THREE.Group;
  colliders: BuildingCollider[];
  /** Vertical world offset to lift the player car while on hydraulic lift */
  getCarLiftY: () => number;
  update: (dt: number, elapsed: number, timeOfDay: TimeOfDay, phase: RepairPhase, carDamaged: boolean) => void;
  dispose: () => void;
}

function makeSignTexture(title: string, subtitle: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 140;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Hazard stripe borders
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 0, canvas.width, 10);
  ctx.fillRect(0, canvas.height - 10, canvas.width, 10);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 54px sans-serif';
  ctx.fillText(title, 256, 68);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(subtitle, 256, 112);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildMechanicNpc(coatHex: number): {
  group: THREE.Group;
  armR: THREE.Group;
  armL: THREE.Group;
  legL: THREE.Mesh;
  legR: THREE.Mesh;
  toolMesh: THREE.Mesh;
  weldLight: THREE.Mesh;
} {
  const g = new THREE.Group();
  const suitMat = new THREE.MeshStandardMaterial({ color: coatHex, roughness: 0.72 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.65 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.48 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.26), suitMat);
  torso.position.y = 1.05;
  torso.castShadow = true;
  g.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), skinMat);
  head.position.y = 1.54;
  g.add(head);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.08, 12), capMat);
  cap.position.y = 1.69;
  g.add(cap);

  const legGeo = new THREE.BoxGeometry(0.16, 0.66, 0.18);
  const legL = new THREE.Mesh(legGeo, suitMat);
  legL.position.set(-0.12, 0.34, 0);
  const legR = new THREE.Mesh(legGeo, suitMat);
  legR.position.set(0.12, 0.34, 0);
  g.add(legL, legR);

  const armL = new THREE.Group();
  armL.position.set(-0.31, 1.32, 0);
  const aLMesh = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.5, 0.12), suitMat);
  aLMesh.position.y = -0.22;
  armL.add(aLMesh);
  g.add(armL);

  const armR = new THREE.Group();
  armR.position.set(0.31, 1.32, 0);
  const aRMesh = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.5, 0.12), suitMat);
  aRMesh.position.y = -0.22;
  armR.add(aRMesh);

  // Wrench / welding tool in right hand
  const toolMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.08, 0.42),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.2 }),
  );
  toolMesh.position.set(0, -0.42, 0.18);
  armR.add(toolMesh);

  // Welding electric arc flash glow
  const weldLight = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.24, 0),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.92 }),
  );
  weldLight.position.set(0, -0.42, 0.44);
  weldLight.visible = false;
  armR.add(weldLight);

  g.add(armR);
  return { group: g, armR, armL, legL, legR, toolMesh, weldLight };
}

export function buildAutoRepairWorld(): AutoRepairWorldHandle {
  const group = new THREE.Group();
  group.position.set(AUTO_REPAIR_ZONE.x, 0, AUTO_REPAIR_ZONE.z);
  const colliders: BuildingCollider[] = [];
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };

  // Concrete apron / epoxy bay pad
  const floorMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.15 }));
  const floor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(26, 0.18, 22)), floorMat);
  floor.position.y = 0.04;
  floor.receiveShadow = true;
  group.add(floor);

  // Hazard yellow bay frame lines
  const yellowMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45, emissive: 0xd97706, emissiveIntensity: 0.25 }));
  for (const sx of [-3.4, 3.4]) {
    const strip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.06, 12)), yellowMat);
    strip.position.set(sx, 0.14, 0);
    group.add(strip);
  }

  // Open drive-through steel frame walls (sides only so cars drive straight through!)
  const wallMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.58, metalness: 0.35 }));
  const accentMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.38, metalness: 0.42 }));
  for (const sx of [-7.5, 7.5]) {
    const wall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 6.2, 16.5)), wallMat);
    wall.position.set(sx, 3.1, 0);
    wall.castShadow = true;
    wall.receiveShadow = true;
    group.add(wall);

    const stripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.22, 0.6, 16.6)), accentMat);
    stripe.position.set(sx, 1.3, 0);
    group.add(stripe);

    colliders.push({
      minX: AUTO_REPAIR_ZONE.x + sx - 0.7,
      maxX: AUTO_REPAIR_ZONE.x + sx + 0.7,
      minZ: AUTO_REPAIR_ZONE.z - 8.4,
      maxZ: AUTO_REPAIR_ZONE.z + 8.4,
      height: 6.2,
      kind: 'auto_repair_wall',
    });
  }

  // Roof canopy + overhead LED strips
  const roof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(17.4, 0.85, 18.2)), wallMat);
  roof.position.y = 6.5;
  roof.castShadow = true;
  group.add(roof);

  const ledMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfef3c7 }));
  for (const lz of [-4.5, 0, 4.5]) {
    const led = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.6, 0.16, 0.45)), ledMat);
    led.position.set(0, 6.02, lz);
    group.add(led);
  }

  // Double-sided overhead glowing USTAXONA signboard
  const signTex = makeSignTexture('USTAXONA', 'AVTO SERVIS · KUZOV TA’MIR');
  textures.push(signTex);
  const signMat = trackMat(new THREE.MeshBasicMaterial({ map: signTex }));
  for (const sz of [9.15, -9.15]) {
    const sign = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(11.6, 3.0)), signMat);
    sign.position.set(0, 7.85, sz);
    if (sz < 0) sign.rotation.y = Math.PI;
    group.add(sign);
  }

  // Rotating amber roof beacon
  const beaconBase = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.42, 0.55, 0.45, 14)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a })),
  );
  beaconBase.position.set(0, 7.15, 0);
  group.add(beaconBase);
  const beaconMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
  const beaconLight = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.36, 12, 10)), beaconMat);
  beaconLight.position.set(0, 7.55, 0);
  group.add(beaconLight);

  // 2-Post Hydraulic Car Lift (raises/lowers visibly during repair!)
  const liftPostMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xef4444, metalness: 0.45, roughness: 0.35 }));
  for (const sx of [-2.85, 2.85]) {
    const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.38, 4.2, 0.38)), liftPostMat);
    post.position.set(sx, 2.1, 0);
    group.add(post);
  }
  const liftPlatform = new THREE.Group();
  const rampMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.65, roughness: 0.38 }));
  for (const sx of [-1.2, 1.2]) {
    const rail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.75, 0.14, 5.4)), rampMat);
    rail.position.set(sx, 0.08, 0);
    liftPlatform.add(rail);
  }
  group.add(liftPlatform);

  // Decorative tool cabinet, spare tire stack & oil drums
  const cabinet = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.1, 1.6, 2.6)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.45 })),
  );
  cabinet.position.set(-5.9, 0.85, -3.5);
  group.add(cabinet);

  const tireStackMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 }));
  for (let i = 0; i < 4; i += 1) {
    const tire = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.36, 0.14, 8, 16)), tireStackMat);
    tire.rotation.x = Math.PI / 2;
    tire.position.set(5.9, 0.22 + i * 0.26, 4.2);
    group.add(tire);
  }

  // Spray paint mist cloud ring (visible during 'painting')
  const mistMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28, depthWrite: false }),
  );
  const paintMist = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.6, 2.0, 5.4)), mistMat);
  paintMist.position.y = 1.6;
  paintMist.visible = false;
  group.add(paintMist);

  // Guide ring on floor pulsing when car is damaged
  const guideRingMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  const guideRing = new THREE.Mesh(trackGeo(new THREE.RingGeometry(4.2, 5.1, 36)), guideRingMat);
  guideRing.rotation.x = -Math.PI / 2;
  guideRing.position.set(0, 0.15, 0);
  group.add(guideRing);

  // Two animated Mechanic NPCs
  const mechA = buildMechanicNpc(0x1d4ed8);
  mechA.group.position.set(-3.9, 0, -2.5);
  mechA.group.rotation.y = Math.PI / 2;
  group.add(mechA.group);

  const mechB = buildMechanicNpc(0x0f766e);
  mechB.group.position.set(3.9, 0, 2.5);
  mechB.group.rotation.y = -Math.PI / 2;
  group.add(mechB.group);

  let liftY = 0;

  return {
    group,
    colliders,
    getCarLiftY: () => liftY,
    update(dt, elapsed, timeOfDay, phase, carDamaged) {
      const isNight = timeOfDay === 'night' || timeOfDay === 'sunset';
      ledMat.color.setHex(isNight ? 0xffffff : 0xfef3c7);

      const repairing = phase !== 'idle' && phase !== 'done';
      const targetLift =
        phase === 'lifting' || phase === 'hammering' || phase === 'welding' || phase === 'painting'
          ? 0.92
          : 0;
      liftY += (targetLift - liftY) * Math.min(1, dt * 2.4);
      liftPlatform.position.y = liftY;

      // Guide ring pulses vividly whenever player car needs repair
      guideRing.visible = carDamaged && !repairing;
      if (guideRing.visible) {
        const s = 1 + Math.sin(elapsed * 4.5) * 0.08;
        guideRing.scale.set(s, s, 1);
        guideRingMat.opacity = 0.25 + 0.3 * (0.5 + 0.5 * Math.sin(elapsed * 5));
      }

      // Beacon spins/flashes faster during active repair
      const blinkSpeed = repairing ? 12 : carDamaged ? 5 : 1.8;
      beaconMat.color.setHex(
        Math.sin(elapsed * blinkSpeed) > 0 ? (repairing ? 0x38bdf8 : 0xfacc15) : 0xd97706,
      );

      // Spray paint mist animation
      paintMist.visible = phase === 'painting';
      if (paintMist.visible) {
        paintMist.position.y = 1.1 + liftY + Math.sin(elapsed * 8) * 0.2;
        paintMist.position.z = Math.sin(elapsed * 5.2) * 1.4;
        mistMat.opacity = 0.22 + 0.14 * Math.sin(elapsed * 12);
      }

      // Mechanic NPC animations matching exact repair phase
      const targetXA = repairing ? -2.2 : -4.4;
      const targetXB = repairing ? 2.2 : 4.4;
      mechA.group.position.x += (targetXA - mechA.group.position.x) * Math.min(1, dt * 2.5);
      mechB.group.position.x += (targetXB - mechB.group.position.x) * Math.min(1, dt * 2.5);

      const walkAmp = Math.abs(targetXA - mechA.group.position.x) > 0.2 ? 0.55 : 0;
      mechA.legL.rotation.x = Math.sin(elapsed * 10) * walkAmp;
      mechA.legR.rotation.x = -Math.sin(elapsed * 10) * walkAmp;
      mechB.legL.rotation.x = Math.sin(elapsed * 10 + 1) * walkAmp;
      mechB.legR.rotation.x = -Math.sin(elapsed * 10 + 1) * walkAmp;

      const welding = phase === 'welding';
      mechA.weldLight.visible = welding && Math.sin(elapsed * 32) > -0.2;
      mechB.weldLight.visible = welding && Math.cos(elapsed * 36) > -0.2;
      if (welding) {
        const ws = 0.7 + Math.random() * 0.9;
        mechA.weldLight.scale.setScalar(ws);
        mechB.weldLight.scale.setScalar(ws);
      }

      if (phase === 'hammering') {
        mechA.armR.rotation.x = -1.2 + Math.sin(elapsed * 18) * 0.95;
        mechB.armR.rotation.x = -1.2 + Math.sin(elapsed * 18 + 1.2) * 0.95;
      } else if (phase === 'welding' || phase === 'painting' || phase === 'polishing') {
        mechA.armR.rotation.x = -1.05 + Math.sin(elapsed * 6) * 0.35;
        mechB.armR.rotation.x = -1.05 + Math.cos(elapsed * 6) * 0.35;
      } else {
        mechA.armR.rotation.x *= 0.88;
        mechB.armR.rotation.x *= 0.88;
      }
    },
    dispose() {
      for (const g of geos) g.dispose();
      for (const m of mats) m.dispose();
      for (const t of textures) t.dispose();
    },
  };
}
