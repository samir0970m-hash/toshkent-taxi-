import * as THREE from 'three';

function createSmokeTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(32, 32, 36, 0.92)');
    grad.addColorStop(0.45, 'rgba(20, 20, 24, 0.65)');
    grad.addColorStop(1, 'rgba(10, 10, 12, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/** Billowing black engine smoke emitter shown over the car hood when fuel hits zero. */
export class EngineSmokeSystem {
  public readonly points: THREE.Group;
  private readonly sootPoints: THREE.Points;
  private readonly count = 48;
  private readonly positions: Float32Array;
  private readonly velocities: Float32Array;
  private readonly ages: Float32Array;
  private readonly maxAges: Float32Array;
  private readonly texture: THREE.CanvasTexture;
  private readonly material: THREE.PointsMaterial;
  private readonly puffGeo: THREE.IcosahedronGeometry;
  private readonly puffs: Array<{
    mesh: THREE.Mesh;
    mat: THREE.MeshStandardMaterial;
    vx: number;
    vy: number;
    vz: number;
    age: number;
    maxAge: number;
  }> = [];
  private spawnAccum = 0;
  private puffAccum = 0;
  private cursor = 0;
  private puffCursor = 0;
  private wasActive = false;

  constructor() {
    this.points = new THREE.Group();
    this.points.name = 'EngineSmokeGroup';

    this.positions = new Float32Array(this.count * 3);
    this.velocities = new Float32Array(this.count * 3);
    this.ages = new Float32Array(this.count);
    this.maxAges = new Float32Array(this.count);
    for (let i = 0; i < this.count; i += 1) {
      this.ages[i] = 99;
      this.maxAges[i] = 1.8;
      this.positions[i * 3 + 1] = -999;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));

    this.texture = createSmokeTexture();
    this.material = new THREE.PointsMaterial({
      map: this.texture,
      size: 2.2,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      color: new THREE.Color(0xffffff),
      sizeAttenuation: true,
    });

    this.sootPoints = new THREE.Points(geo, this.material);
    this.sootPoints.frustumCulled = false;
    this.points.add(this.sootPoints);

    // Volumetric 3D billowing charcoal smoke puffs (guaranteed visible on all GPUs)
    this.puffGeo = new THREE.IcosahedronGeometry(0.42, 1);
    for (let i = 0; i < 18; i += 1) {
      const mat = new THREE.MeshStandardMaterial({
        color: i % 3 === 0 ? 0x26292e : 0x14171c,
        roughness: 1.0,
        metalness: 0.0,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(this.puffGeo, mat);
      mesh.visible = false;
      this.points.add(mesh);
      this.puffs.push({ mesh, mat, vx: 0, vy: 1.8, vz: 0, age: 99, maxAge: 1.8 });
    }

    this.points.visible = false;
  }

  public update(dt: number, active: boolean, hoodX: number, hoodY: number, hoodZ: number): void {
    let anyAlive = active;
    if (active && !this.wasActive) {
      for (let s = 0; s < 8; s += 1) {
        const p = this.puffs[this.puffCursor];
        this.puffCursor = (this.puffCursor + 1) % this.puffs.length;
        const frac = s / 8;
        p.age = frac * 1.1;
        p.maxAge = 1.65 + (s % 3) * 0.25;
        p.vx = (Math.random() - 0.5) * 0.45;
        p.vy = 1.65 + Math.random() * 0.65;
        p.vz = (Math.random() - 0.5) * 0.45;
        p.mesh.position.set(
          hoodX + (Math.random() - 0.5) * 0.45,
          hoodY + 0.15 + p.age * 1.65,
          hoodZ + (Math.random() - 0.5) * 0.45,
        );
        p.mesh.visible = true;
      }
    }
    this.wasActive = active;

    if (active) {
      this.spawnAccum += dt * 16;
      while (this.spawnAccum >= 1) {
        this.spawnAccum -= 1;
        const idx = this.cursor;
        this.cursor = (this.cursor + 1) % this.count;
        this.positions[idx * 3] = hoodX + (Math.random() - 0.5) * 0.55;
        this.positions[idx * 3 + 1] = hoodY;
        this.positions[idx * 3 + 2] = hoodZ + (Math.random() - 0.5) * 0.55;
        this.velocities[idx * 3] = (Math.random() - 0.5) * 0.65;
        this.velocities[idx * 3 + 1] = 1.6 + Math.random() * 1.1;
        this.velocities[idx * 3 + 2] = (Math.random() - 0.5) * 0.65;
        this.ages[idx] = 0;
        this.maxAges[idx] = 1.4 + Math.random() * 1.0;
      }

      this.puffAccum += dt * 8.5;
      while (this.puffAccum >= 1) {
        this.puffAccum -= 1;
        const p = this.puffs[this.puffCursor];
        this.puffCursor = (this.puffCursor + 1) % this.puffs.length;
        p.mesh.position.set(
          hoodX + (Math.random() - 0.5) * 0.5,
          hoodY + 0.12,
          hoodZ + (Math.random() - 0.5) * 0.5,
        );
        p.mesh.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
        p.mesh.scale.setScalar(0.55);
        p.mesh.visible = true;
        p.vx = (Math.random() - 0.5) * 0.55;
        p.vy = 1.55 + Math.random() * 0.9;
        p.vz = (Math.random() - 0.5) * 0.55;
        p.age = 0;
        p.maxAge = 1.6 + Math.random() * 0.7;
      }
    }

    for (let i = 0; i < this.count; i += 1) {
      if (this.ages[i] >= this.maxAges[i]) continue;
      anyAlive = true;
      this.ages[i] += dt;
      if (this.ages[i] >= this.maxAges[i]) {
        this.positions[i * 3 + 1] = -999;
        continue;
      }
      this.positions[i * 3] += this.velocities[i * 3] * dt;
      this.positions[i * 3 + 1] += this.velocities[i * 3 + 1] * dt;
      this.positions[i * 3 + 2] += this.velocities[i * 3 + 2] * dt;
      this.velocities[i * 3 + 1] += 0.25 * dt;
      this.velocities[i * 3] *= 1 - dt * 0.35;
      this.velocities[i * 3 + 2] *= 1 - dt * 0.35;
    }

    for (const p of this.puffs) {
      if (p.age >= p.maxAge) continue;
      anyAlive = true;
      p.age += dt;
      if (p.age >= p.maxAge) {
        p.mesh.visible = false;
        p.mat.opacity = 0;
        continue;
      }
      const k = p.age / p.maxAge;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.mesh.rotation.y += dt * 0.9;
      p.mesh.scale.setScalar(0.55 + k * 2.1);
      p.mat.opacity = k < 0.2 ? (k / 0.2) * 0.76 : (1 - (k - 0.2) / 0.8) * 0.76;
    }

    this.points.visible = anyAlive;
    if (anyAlive) {
      (this.sootPoints.geometry.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
    }
  }

  public dispose(): void {
    this.sootPoints.geometry.dispose();
    this.material.dispose();
    this.texture.dispose();
    this.puffGeo.dispose();
    for (const p of this.puffs) {
      p.mat.dispose();
    }
  }
}

export class RoadsideRescueRig {
  public readonly root = new THREE.Group();
  private readonly fuelTruckGroup = new THREE.Group();
  private readonly towTruckGroup = new THREE.Group();
  private readonly wheels: THREE.Object3D[] = [];
  private readonly beaconMats: THREE.MeshStandardMaterial[] = [];
  private readonly beaconLights: THREE.PointLight[] = [];

  // Fuel truck animated parts (driven by THREE.AnimationMixer)
  private readonly workerRoot = new THREE.Group();
  private readonly workerRightArm = new THREE.Group();
  private readonly workerLeftLeg = new THREE.Group();
  private readonly workerRightLeg = new THREE.Group();
  private readonly hoseMesh: THREE.Mesh;

  // Tow truck animated parts (driven by THREE.AnimationMixer)
  private readonly rampPivot = new THREE.Group();
  private readonly winchCableMesh: THREE.Mesh;

  private readonly mixer: THREE.AnimationMixer;
  private readonly actions: Record<
    'fuelConnect' | 'fuelPump' | 'fuelDisconnect' | 'towLoad' | 'towUnload',
    THREE.AnimationAction
  >;
  private activeMode: 'fuel' | 'tow' | null = null;
  private currentClipKey: keyof RoadsideRescueRig['actions'] | null = null;

  constructor() {
    this.root.visible = false;

    const tireMat = new THREE.MeshStandardMaterial({ color: 0x181a1e, roughness: 0.92 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.72, roughness: 0.25 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.4,
      roughness: 0.15,
      transparent: true,
      opacity: 0.72,
    });
    const headlightMat = new THREE.MeshStandardMaterial({
      color: 0xfff7d6,
      emissive: 0xffe49c,
      emissiveIntensity: 1.6,
    });
    const chassisMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.75 });

    const makeWheel = (x: number, y: number, z: number, parent: THREE.Group) => {
      const wg = new THREE.Group();
      wg.position.set(x, y, z);
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.34, 14), tireMat);
      tire.rotation.z = Math.PI / 2;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.36, 10), rimMat);
      rim.rotation.z = Math.PI / 2;
      wg.add(tire, rim);
      parent.add(wg);
      this.wheels.push(wg);
    };

    const makeBeacons = (parent: THREE.Group, y: number, z: number) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.1, 0.32), chassisMat);
      bar.position.set(0, y, z);
      parent.add(bar);
      for (const sx of [-0.52, 0.52]) {
        const bMat = new THREE.MeshStandardMaterial({
          color: 0xf59e0b,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.2,
          roughness: 0.2,
        });
        const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.2, 10), bMat);
        dome.position.set(sx, y + 0.14, z);
        parent.add(dome);
        this.beaconMats.push(bMat);
      }
      const pLight = new THREE.PointLight(0xff9f1a, 0, 18, 1.8);
      pLight.position.set(0, y + 0.65, z);
      parent.add(pLight);
      this.beaconLights.push(pLight);
    };

    // ─── 1. FUEL DELIVERY TRUCK (BENZOVOZ) ───
    const fuelYellow = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.32, metalness: 0.25 });
    const tankWhite = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.28, metalness: 0.35 });
    const hazardOrange = new THREE.MeshStandardMaterial({
      color: 0xea580c,
      roughness: 0.4,
      emissive: 0x451a03,
      emissiveIntensity: 0.25,
    });

    const fChassis = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.45, 6.4), chassisMat);
    fChassis.position.set(0, 0.68, 0);
    fChassis.castShadow = true;
    this.fuelTruckGroup.add(fChassis);

    const fCab = new THREE.Mesh(new THREE.BoxGeometry(2.26, 1.85, 2.05), fuelYellow);
    fCab.position.set(0, 1.82, 2.05);
    fCab.castShadow = true;
    this.fuelTruckGroup.add(fCab);

    const fGlass = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.85, 0.12), glassMat);
    fGlass.position.set(0, 2.15, 3.04);
    this.fuelTruckGroup.add(fGlass);

    for (const hx of [-0.78, 0.78]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.24, 0.1), headlightMat);
      hl.position.set(hx, 1.28, 3.06);
      this.fuelTruckGroup.add(hl);
    }

    const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 4.05, 20), tankWhite);
    tank.rotation.x = Math.PI / 2;
    tank.position.set(0, 1.98, -1.05);
    tank.castShadow = true;
    this.fuelTruckGroup.add(tank);

    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(1.075, 1.075, 0.65, 20), hazardOrange);
    stripe.rotation.x = Math.PI / 2;
    stripe.position.set(0, 1.98, -1.05);
    this.fuelTruckGroup.add(stripe);

    const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.42, 12), chassisMat);
    reel.rotation.z = Math.PI / 2;
    reel.position.set(-1.12, 1.25, -2.55);
    this.fuelTruckGroup.add(reel);

    // Hose mesh anchored at side reel, animated to extend outward to player car
    const hoseGeo = new THREE.CylinderGeometry(0.06, 0.06, 1.0, 8);
    hoseGeo.rotateZ(Math.PI / 2);
    hoseGeo.translate(-0.5, 0, 0);
    this.hoseMesh = new THREE.Mesh(
      hoseGeo,
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.75 }),
    );
    this.hoseMesh.name = 'FuelHose';
    this.hoseMesh.position.set(-1.15, 1.15, -1.1);
    this.hoseMesh.scale.set(0.25, 1, 1);
    this.hoseMesh.visible = false;
    this.fuelTruckGroup.add(this.hoseMesh);

    makeWheel(-1.12, 0.48, 2.0, this.fuelTruckGroup);
    makeWheel(1.12, 0.48, 2.0, this.fuelTruckGroup);
    makeWheel(-1.12, 0.48, -1.65, this.fuelTruckGroup);
    makeWheel(1.12, 0.48, -1.65, this.fuelTruckGroup);
    makeBeacons(this.fuelTruckGroup, 2.8, 2.05);

    // Fuel worker NPC rig (steps out alongside player car)
    this.workerRoot.name = 'FuelWorker';
    this.workerRoot.position.set(-1.35, 0, 0.25);
    this.workerRoot.visible = false;

    const vestMat = new THREE.MeshStandardMaterial({
      color: 0x84cc16,
      emissive: 0x1a2e05,
      emissiveIntensity: 0.35,
      roughness: 0.65,
    });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xe8be9e, roughness: 0.6 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
    const hatMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.64, 0.26), vestMat);
    torso.position.y = 1.12;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), skinMat);
    head.position.y = 1.62;
    const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.23, 0.14, 12), hatMat);
    hat.position.y = 1.76;

    this.workerLeftLeg.name = 'WorkerLeftLeg';
    this.workerLeftLeg.position.set(-0.12, 0.78, 0);
    const lLeg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 0.2), pantsMat);
    lLeg.position.y = -0.36;
    this.workerLeftLeg.add(lLeg);

    this.workerRightLeg.name = 'WorkerRightLeg';
    this.workerRightLeg.position.set(0.12, 0.78, 0);
    const rLeg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 0.2), pantsMat);
    rLeg.position.y = -0.36;
    this.workerRightLeg.add(rLeg);

    this.workerRightArm.name = 'WorkerRightArm';
    this.workerRightArm.position.set(-0.3, 1.38, 0);
    const rArm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.54, 0.16), vestMat);
    rArm.position.y = -0.27;
    const nozzle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.36), hazardOrange);
    nozzle.position.set(0, -0.52, -0.14);
    this.workerRightArm.add(rArm, nozzle);

    const lArm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.54, 0.16), vestMat);
    lArm.position.set(0.3, 1.11, 0);

    this.workerRoot.add(torso, head, hat, this.workerLeftLeg, this.workerRightLeg, this.workerRightArm, lArm);
    this.fuelTruckGroup.add(this.workerRoot);

    // ─── 2. TOW TRUCK (EVAKUATOR) ───
    const towOrange = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35, metalness: 0.22 });
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.62, metalness: 0.45 });

    const tChassis = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.45, 7.6), chassisMat);
    tChassis.position.set(0, 0.68, 0);
    tChassis.castShadow = true;
    this.towTruckGroup.add(tChassis);

    const tCab = new THREE.Mesh(new THREE.BoxGeometry(2.34, 1.92, 2.2), towOrange);
    tCab.position.set(0, 1.86, 2.55);
    tCab.castShadow = true;
    this.towTruckGroup.add(tCab);

    const tGlass = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.88, 0.12), glassMat);
    tGlass.position.set(0, 2.18, 3.62);
    this.towTruckGroup.add(tGlass);

    for (const hx of [-0.82, 0.82]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.1), headlightMat);
      hl.position.set(hx, 1.32, 3.64);
      this.towTruckGroup.add(hl);
    }

    // Tilting hydraulic flatbed ramp
    this.rampPivot.name = 'TowRampPivot';
    this.rampPivot.position.set(0, 1.02, -3.55);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.18, 5.15), deckMat);
    deck.position.set(0, 0.08, 2.52);
    deck.receiveShadow = true;
    deck.castShadow = true;
    this.rampPivot.add(deck);

    for (const rx of [-1.22, 1.22]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 5.15), towOrange);
      rail.position.set(rx, 0.26, 2.52);
      this.rampPivot.add(rail);
    }

    const winch = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.25, 10), rimMat);
    winch.rotation.z = Math.PI / 2;
    winch.position.set(0, 0.42, 4.92);
    this.rampPivot.add(winch);

    const cableGeo = new THREE.CylinderGeometry(0.035, 0.035, 1.0, 6);
    cableGeo.rotateX(Math.PI / 2);
    cableGeo.translate(0, 0, -0.5);
    this.winchCableMesh = new THREE.Mesh(cableGeo, rimMat);
    this.winchCableMesh.name = 'WinchCable';
    this.winchCableMesh.position.set(0, 0.42, 4.88);
    this.winchCableMesh.scale.set(1, 1, 0.01);
    this.rampPivot.add(this.winchCableMesh);

    this.towTruckGroup.add(this.rampPivot);

    makeWheel(-1.18, 0.48, 2.5, this.towTruckGroup);
    makeWheel(1.18, 0.48, 2.5, this.towTruckGroup);
    makeWheel(-1.18, 0.48, -1.8, this.towTruckGroup);
    makeWheel(1.18, 0.48, -1.8, this.towTruckGroup);
    makeWheel(-1.18, 0.48, -3.05, this.towTruckGroup);
    makeWheel(1.18, 0.48, -3.05, this.towTruckGroup);
    makeBeacons(this.towTruckGroup, 2.86, 2.55);

    this.root.add(this.fuelTruckGroup, this.towTruckGroup);

    // ─── THREE.AnimationMixer Keyframe Clips ───
    this.mixer = new THREE.AnimationMixer(this.root);

    const fuelConnectClip = new THREE.AnimationClip('fuelConnect', 1.4, [
      new THREE.VectorKeyframeTrack('FuelWorker.position', [0, 0.7, 1.4], [
        -1.35, 0, 0.25,
        -2.05, 0, -0.45,
        -2.55, 0, -0.95,
      ]),
      new THREE.NumberKeyframeTrack('WorkerRightArm.rotation[x]', [0, 0.8, 1.4], [0, -0.9, -1.25]),
      new THREE.NumberKeyframeTrack('WorkerLeftLeg.rotation[x]', [0, 0.35, 0.7, 1.05, 1.4], [0, 0.42, -0.35, 0.32, 0]),
      new THREE.NumberKeyframeTrack('WorkerRightLeg.rotation[x]', [0, 0.35, 0.7, 1.05, 1.4], [0, -0.42, 0.35, -0.32, 0]),
      new THREE.VectorKeyframeTrack('FuelHose.scale', [0, 0.5, 1.4], [
        0.2, 1, 1,
        1.1, 1, 1,
        2.6, 1, 1,
      ]),
    ]);

    const fuelPumpClip = new THREE.AnimationClip('fuelPump', 0.9, [
      new THREE.NumberKeyframeTrack('WorkerRightArm.rotation[x]', [0, 0.45, 0.9], [-1.25, -1.08, -1.25]),
      new THREE.VectorKeyframeTrack('FuelHose.scale', [0, 0.45, 0.9], [
        2.6, 1.0, 1.0,
        2.65, 1.28, 1.28,
        2.6, 1.0, 1.0,
      ]),
    ]);

    const fuelDisconnectClip = new THREE.AnimationClip('fuelDisconnect', 1.2, [
      new THREE.VectorKeyframeTrack('FuelWorker.position', [0, 0.6, 1.2], [
        -2.55, 0, -0.95,
        -1.95, 0, -0.35,
        -1.35, 0, 0.25,
      ]),
      new THREE.NumberKeyframeTrack('WorkerRightArm.rotation[x]', [0, 0.6, 1.2], [-1.25, -0.5, 0]),
      new THREE.VectorKeyframeTrack('FuelHose.scale', [0, 0.5, 1.2], [
        2.6, 1, 1,
        1.0, 1, 1,
        0.2, 1, 1,
      ]),
    ]);

    const towLoadClip = new THREE.AnimationClip('towLoad', 2.8, [
      new THREE.NumberKeyframeTrack('TowRampPivot.rotation[x]', [0, 0.75, 2.0, 2.8], [0, -0.22, -0.22, 0]),
      new THREE.VectorKeyframeTrack('WinchCable.scale', [0, 0.7, 2.0, 2.8], [
        1, 1, 0.05,
        1, 1, 5.2,
        1, 1, 1.4,
        1, 1, 1.4,
      ]),
    ]);

    const towUnloadClip = new THREE.AnimationClip('towUnload', 2.2, [
      new THREE.NumberKeyframeTrack('TowRampPivot.rotation[x]', [0, 0.7, 1.5, 2.2], [0, -0.22, -0.22, 0]),
      new THREE.VectorKeyframeTrack('WinchCable.scale', [0, 0.7, 1.5, 2.2], [
        1, 1, 1.4,
        1, 1, 4.6,
        1, 1, 0.2,
        1, 1, 0.05,
      ]),
    ]);

    this.actions = {
      fuelConnect: this.mixer.clipAction(fuelConnectClip),
      fuelPump: this.mixer.clipAction(fuelPumpClip),
      fuelDisconnect: this.mixer.clipAction(fuelDisconnectClip),
      towLoad: this.mixer.clipAction(towLoadClip),
      towUnload: this.mixer.clipAction(towUnloadClip),
    };

    for (const key of ['fuelConnect', 'fuelDisconnect', 'towLoad', 'towUnload'] as const) {
      this.actions[key].setLoop(THREE.LoopOnce, 1);
      this.actions[key].clampWhenFinished = true;
    }
    this.actions.fuelPump.setLoop(THREE.LoopRepeat, Infinity);
  }

  public show(mode: 'fuel' | 'tow'): void {
    this.activeMode = mode;
    this.root.visible = true;
    this.fuelTruckGroup.visible = mode === 'fuel';
    this.towTruckGroup.visible = mode === 'tow';
    this.workerRoot.visible = false;
    this.hoseMesh.visible = false;
    this.resetAnimations();
  }

  public hide(): void {
    this.root.visible = false;
    this.activeMode = null;
    this.workerRoot.visible = false;
    this.hoseMesh.visible = false;
    this.resetAnimations();
  }

  public playClip(name: keyof RoadsideRescueRig['actions']): void {
    if (this.currentClipKey === name) return;
    if (this.currentClipKey) {
      this.actions[this.currentClipKey].stop();
    }
    this.currentClipKey = name;
    if (name === 'fuelConnect' || name === 'fuelPump' || name === 'fuelDisconnect') {
      this.workerRoot.visible = true;
      this.hoseMesh.visible = true;
    }
    const action = this.actions[name];
    action.reset().play();
  }

  public resetAnimations(): void {
    this.mixer.stopAllAction();
    this.currentClipKey = null;
    this.workerRoot.position.set(-1.35, 0, 0.25);
    this.workerRightArm.rotation.x = 0;
    this.workerLeftLeg.rotation.x = 0;
    this.workerRightLeg.rotation.x = 0;
    this.hoseMesh.scale.set(0.2, 1, 1);
    this.rampPivot.rotation.x = 0;
    this.winchCableMesh.scale.set(1, 1, 0.05);
  }

  /** Computes the world coordinates where a towed player car should rest on the flatbed. */
  public getTowDeckWorldPosition(out: THREE.Vector3): THREE.Vector3 {
    out.set(0, 1.18, -1.05);
    return this.towTruckGroup.localToWorld(out);
  }

  public update(dt: number, elapsed: number, drivingSpeed: number, beaconsActive: boolean): void {
    if (!this.root.visible) return;

    this.mixer.update(dt);

    // Spin wheels proportionally to travel speed
    if (Math.abs(drivingSpeed) > 0.05) {
      const spin = (drivingSpeed / 0.48) * dt;
      for (const w of this.wheels) {
        w.rotation.x += spin;
      }
    }

    // Flashing amber beacon lights
    const flash = beaconsActive ? (Math.sin(elapsed * 12) > 0 ? 1 : 0.08) : 0.05;
    for (let i = 0; i < this.beaconMats.length; i += 1) {
      const alt = beaconsActive ? (Math.sin(elapsed * 12 + (i % 2) * Math.PI) > 0 ? 1 : 0.1) : 0.08;
      this.beaconMats[i].emissiveIntensity = alt * 3.2;
    }
    for (const pl of this.beaconLights) {
      pl.intensity = beaconsActive ? flash * 5.5 : 0;
    }

    if (this.activeMode === 'fuel' && this.currentClipKey === 'fuelDisconnect') {
      const dAction = this.actions.fuelDisconnect;
      if (dAction.time >= dAction.getClip().duration - 0.05) {
        this.workerRoot.visible = false;
        this.hoseMesh.visible = false;
      }
    }
  }

  public dispose(): void {
    this.mixer.stopAllAction();
    this.root.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
  }
}
