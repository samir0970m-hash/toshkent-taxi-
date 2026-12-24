import * as THREE from 'three';
import { BUS_STOPS, SALON_LOCATION, SCHOOL_LOCATION } from './lifeSimCatalog.ts';

export class LifeSimWorldProps {
  public readonly group = new THREE.Group();
  private readonly busGroup = new THREE.Group();
  private readonly frontDoorPivot = new THREE.Group();
  private readonly rearDoorPivot = new THREE.Group();
  private readonly busWheels: THREE.Object3D[] = [];
  private readonly mixer: THREE.AnimationMixer;
  private readonly doorOpenAction: THREE.AnimationAction;
  private readonly doorCloseAction: THREE.AnimationAction;
  private readonly teacherArmPivot = new THREE.Group();
  private readonly stopRings: THREE.Mesh[] = [];
  private busActive = false;
  private busOrigin = new THREE.Vector3();
  private busDir = new THREE.Vector3(0, 0, -1);

  constructor() {
    this.group.name = 'LifeSimWorldProps';

    const metalMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.35 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.48,
      roughness: 0.12,
    });
    const benchMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 });

    // ─── 1. Bus Stop Shelters across the map ───
    for (const stop of BUS_STOPS) {
      const shelter = new THREE.Group();
      shelter.position.set(stop.x, 0, stop.z);
      shelter.rotation.y = stop.heading;

      const accentMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(stop.color),
        emissive: new THREE.Color(stop.color),
        emissiveIntensity: 0.35,
        roughness: 0.3,
      });

      // Canopy & posts
      const roof = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.22, 2.3), metalMat);
      roof.position.set(0, 2.95, 0);
      roof.castShadow = true;
      const trim = new THREE.Mesh(new THREE.BoxGeometry(5.68, 0.18, 2.36), accentMat);
      trim.position.set(0, 3.08, 0);
      shelter.add(roof, trim);

      for (const px of [-2.45, 2.45]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.9, 0.16), metalMat);
        post.position.set(px, 1.45, -0.85);
        shelter.add(post);
      }

      const backGlass = new THREE.Mesh(new THREE.BoxGeometry(4.9, 2.1, 0.08), glassMat);
      backGlass.position.set(0, 1.55, -0.86);
      shelter.add(backGlass);

      const bench = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 0.6), benchMat);
      bench.position.set(0, 0.56, -0.35);
      shelter.add(bench);

      // Bus sign pole
      const signPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 3.4, 8), metalMat);
      signPole.position.set(3.2, 1.7, 0.4);
      const signBox = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.12), accentMat);
      signBox.position.set(3.2, 3.15, 0.4);
      shelter.add(signPole, signBox);

      // Pulsing glowing ground marker ring
      const ringMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(stop.color),
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(new THREE.RingGeometry(2.4, 2.85, 24), ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(0, 0.08, 2.8);
      shelter.add(ring);
      this.stopRings.push(ring);

      this.group.add(shelter);
    }

    // ─── 2. School / University Building with Classroom Window & Teacher NPC ───
    const school = new THREE.Group();
    school.position.set(SCHOOL_LOCATION.x, 0, SCHOOL_LOCATION.z);
    const schoolWall = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.75 });
    const schoolRoof = new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.5 });
    const boardMat = new THREE.MeshStandardMaterial({ color: 0x064e3b, roughness: 0.85 });

    const sBody = new THREE.Mesh(new THREE.BoxGeometry(16, 7.2, 12), schoolWall);
    sBody.position.y = 3.6;
    sBody.castShadow = true;
    const sRoof = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.7, 13), schoolRoof);
    sRoof.position.y = 7.5;
    const sDoor = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.4, 0.3), new THREE.MeshStandardMaterial({ color: 0x92400e }));
    sDoor.position.set(0, 1.7, 6.08);
    const sBoard = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.2, 0.14), boardMat);
    sBoard.position.set(0, 4.9, 6.08);

    // Outdoor teacher NPC next to board writing animation
    const teacher = new THREE.Group();
    teacher.position.set(3.2, 0, 7.6);
    const tTorso = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.66, 0.28),
      new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.7 }),
    );
    tTorso.position.y = 1.1;
    const tHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xe8be9e, roughness: 0.6 }),
    );
    tHead.position.y = 1.62;
    this.teacherArmPivot.position.set(-0.3, 1.38, 0);
    const tArm = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 0.55, 0.15),
      new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.7 }),
    );
    tArm.position.y = -0.25;
    this.teacherArmPivot.add(tArm);
    teacher.add(tTorso, tHead, this.teacherArmPivot);

    // Classroom desk outside/porch showcase
    const desk = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.78, 0.9), benchMat);
    desk.position.set(-3.2, 0.39, 7.8);
    school.add(sBody, sRoof, sDoor, sBoard, teacher, desk);
    this.group.add(school);

    // ─── 3. Barber / Beauty Salon Building ───
    const salon = new THREE.Group();
    salon.position.set(SALON_LOCATION.x, 0, SALON_LOCATION.z);
    const salonWall = new THREE.MeshStandardMaterial({ color: 0xfce7f3, roughness: 0.65 });
    const salonTrim = new THREE.MeshStandardMaterial({
      color: 0xec4899,
      emissive: 0x831843,
      emissiveIntensity: 0.45,
      roughness: 0.3,
    });
    const salBody = new THREE.Mesh(new THREE.BoxGeometry(12, 5.4, 9.5), salonWall);
    salBody.position.y = 2.7;
    salBody.castShadow = true;
    const salAwning = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.45, 2.2), salonTrim);
    salAwning.position.set(0, 3.8, 5.4);
    const salGlass = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.8, 0.14), glassMat);
    salGlass.position.set(0, 1.5, 4.8);
    // Spinning barber pole
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.5, 12), salonTrim);
    pole.position.set(4.8, 2.4, 5.1);
    salon.add(salBody, salAwning, salGlass, pole);
    this.group.add(salon);

    // ─── 4. Animated City Bus (drives & opens doors via THREE.AnimationMixer) ───
    const busBodyMat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.32, metalness: 0.18 });
    const busRoofMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.4, 9.6), busBodyMat);
    chassis.position.y = 1.65;
    chassis.castShadow = true;
    const roofCap = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.25, 9.6), busRoofMat);
    roofCap.position.y = 2.92;
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.15, 0.14), glassMat);
    windshield.position.set(0, 2.0, 4.78);
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(2.64, 0.95, 7.6), glassMat);
    sideGlass.position.set(0, 2.05, 0);

    // Folding doors driven by THREE.AnimationMixer
    this.frontDoorPivot.name = 'BusFrontDoor';
    this.frontDoorPivot.position.set(1.32, 1.4, 3.2);
    const fDoor = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.0, 1.1), busRoofMat);
    fDoor.position.set(0, 0, -0.55);
    this.frontDoorPivot.add(fDoor);

    this.rearDoorPivot.name = 'BusRearDoor';
    this.rearDoorPivot.position.set(1.32, 1.4, -1.2);
    const rDoor = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.0, 1.1), busRoofMat);
    rDoor.position.set(0, 0, -0.55);
    this.rearDoorPivot.add(rDoor);

    for (const [wx, wz] of [
      [-1.25, 3.1],
      [1.25, 3.1],
      [-1.25, -2.9],
      [1.25, -2.9],
    ]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.34, 14), tireMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.48, wz);
      this.busGroup.add(wheel);
      this.busWheels.push(wheel);
    }

    this.busGroup.add(chassis, roofCap, windshield, sideGlass, this.frontDoorPivot, this.rearDoorPivot);
    this.busGroup.visible = false;
    this.group.add(this.busGroup);

    this.mixer = new THREE.AnimationMixer(this.busGroup);
    const openClip = new THREE.AnimationClip('busDoorsOpen', 0.55, [
      new THREE.NumberKeyframeTrack('BusFrontDoor.rotation[y]', [0, 0.55], [0, -1.35]),
      new THREE.NumberKeyframeTrack('BusRearDoor.rotation[y]', [0, 0.55], [0, -1.35]),
    ]);
    const closeClip = new THREE.AnimationClip('busDoorsClose', 0.5, [
      new THREE.NumberKeyframeTrack('BusFrontDoor.rotation[y]', [0, 0.5], [-1.35, 0]),
      new THREE.NumberKeyframeTrack('BusRearDoor.rotation[y]', [0, 0.5], [-1.35, 0]),
    ]);
    this.doorOpenAction = this.mixer.clipAction(openClip);
    this.doorOpenAction.setLoop(THREE.LoopOnce, 1);
    this.doorOpenAction.clampWhenFinished = true;
    this.doorCloseAction = this.mixer.clipAction(closeClip);
    this.doorCloseAction.setLoop(THREE.LoopOnce, 1);
    this.doorCloseAction.clampWhenFinished = true;
  }

  public startBusDeparture(x: number, z: number, heading: number): void {
    this.busActive = true;
    this.busOrigin.set(x, 0, z);
    this.busDir.set(Math.sin(heading), 0, Math.cos(heading));
    this.busGroup.position.set(x, 0, z);
    this.busGroup.rotation.y = heading;
    this.busGroup.visible = true;
    this.doorCloseAction.stop();
    this.doorOpenAction.reset().play();
  }

  public stopBus(): void {
    this.busActive = false;
    this.busGroup.visible = false;
  }

  public update(dt: number, elapsed: number, busRideProgress: number): void {
    // Animate pulsing bus stop ground rings
    const pulse = 1 + Math.sin(elapsed * 3.5) * 0.08;
    for (const r of this.stopRings) {
      r.scale.setScalar(pulse);
    }

    // Teacher NPC chalkboard writing arm motion
    this.teacherArmPivot.rotation.x = -1.15 + Math.sin(elapsed * 5.2) * 0.22;
    this.teacherArmPivot.rotation.z = Math.cos(elapsed * 3.1) * 0.16;

    if (this.busActive) {
      this.mixer.update(dt);
      if (busRideProgress > 0.22 && busRideProgress < 0.32) {
        if (!this.doorCloseAction.isRunning()) {
          this.doorOpenAction.stop();
          this.doorCloseAction.reset().play();
        }
      }
      if (busRideProgress > 0.25) {
        const travel = (busRideProgress - 0.25) * 58;
        this.busGroup.position.copy(this.busOrigin).addScaledVector(this.busDir, travel);
        for (const w of this.busWheels) w.rotation.x += dt * 16;
      }
    }
  }

  public dispose(): void {
    this.mixer.stopAllAction();
    this.group.traverse((obj) => {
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
