import * as THREE from 'three';
import type { CabinCameraView, FlightState } from './flightRules';
import type { TimeOfDay } from './types';

export interface FlightCabinWorldHandle {
  group: THREE.Group;
  setRouteBanner: (flightCode: string, origin: string, destination: string) => void;
  update: (dt: number, elapsed: number, state: FlightState, timeOfDay: TimeOfDay) => void;
  getCameraPose: (
    view: CabinCameraView,
    elapsed: number,
    turbulence: number,
  ) => { pos: THREE.Vector3; look: THREE.Vector3 };
  dispose: () => void;
}

const _camPos = new THREE.Vector3();
const _camLook = new THREE.Vector3();

function drawBulkheadScreen(
  canvas: HTMLCanvasElement,
  flightCode: string,
  origin: string,
  destination: string,
): void {
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0a192f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle gold/sky header accent
  const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
  grad.addColorStop(0, '#0284c7');
  grad.addColorStop(0.5, '#0ea5e9');
  grad.addColorStop(1, '#f59e0b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, 14);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#bae6fd';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`UZBEKISTAN AIRWAYS · ${flightCode}`, canvas.width / 2, 56);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 46px sans-serif';
  ctx.fillText(`${origin}  ✈  ${destination}`, canvas.width / 2, 122);

  // Dashed curved flight arc
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 8]);
  ctx.beginPath();
  ctx.moveTo(90, 178);
  ctx.quadraticCurveTo(canvas.width / 2, 134, canvas.width - 90, 178);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('KAMARLARNI TAQING · FASTEN SEATBELT', canvas.width / 2, 222);
}

function buildSeatedPassenger(shirtHex: number, hairHex: number): THREE.Group {
  const g = new THREE.Group();
  const shirt = new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.72 });
  const skin = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.65 });
  const hair = new THREE.MeshStandardMaterial({ color: hairHex, roughness: 0.85 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.24), shirt);
  torso.position.set(0, 0.78, -0.04);
  g.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 10, 8), skin);
  head.position.set(0, 1.18, -0.02);
  g.add(head);

  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), hair);
  hairCap.position.set(0, 1.2, -0.03);
  g.add(hairCap);

  return g;
}

export function buildFlightCabinWorld(): FlightCabinWorldHandle {
  const group = new THREE.Group();
  group.name = 'FlightCabinWorld';
  group.position.set(0, 620, 0); // High in clear sky away from city collision/buildings
  group.visible = false;

  const cabinPivot = new THREE.Group();
  group.add(cabinPivot);

  const ownedGeos: THREE.BufferGeometry[] = [];
  const ownedMats: THREE.Material[] = [];
  const ownedTexs: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    ownedGeos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    ownedMats.push(m);
    return m;
  };

  // Materials
  const wallMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.62, metalness: 0.08 }));
  const trimMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.45, metalness: 0.22 }));
  const carpetMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f2544, roughness: 0.92, metalness: 0.04 }));
  const seatMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.56, metalness: 0.1 }));
  const headrestMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 }));
  const armMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.35 }));
  const aisleLightMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
  const ledStripMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xe0f2fe }));

  const cabinLen = 19.5;
  const halfW = 2.45;

  // Floor carpet & ceiling arch
  const floor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(halfW * 2.1, 0.14, cabinLen)), carpetMat);
  floor.position.set(0, -0.07, 0);
  cabinPivot.add(floor);

  const ceiling = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(halfW * 2.15, 0.18, cabinLen)),
    wallMat,
  );
  ceiling.position.set(0, 2.95, 0);
  cabinPivot.add(ceiling);

  // Overhead warm/sky cabin LED wash strips
  for (const sx of [-1.05, 1.05]) {
    const strip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.05, cabinLen - 1.2)), ledStripMat);
    strip.position.set(sx, 2.84, 0);
    cabinPivot.add(strip);
  }

  // Interior Cabin Warm Point Lights (balanced & soft)
  const cabinLightFront = new THREE.PointLight(0xfff1d6, 14, 16, 1.4);
  cabinLightFront.position.set(0, 2.5, -4.5);
  const cabinLightBack = new THREE.PointLight(0xe0f2fe, 12, 16, 1.4);
  cabinLightBack.position.set(0, 2.5, 4.2);
  cabinPivot.add(cabinLightFront, cabinLightBack);

  // Pulsing amber emergency aisle guide lights
  const aisleLightMeshes: THREE.Mesh[] = [];
  for (let z = -8.4; z <= 8.4; z += 1.4) {
    for (const sx of [-0.46, 0.46]) {
      const dot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.03, 0.24)), aisleLightMat);
      dot.position.set(sx, 0.015, z);
      cabinPivot.add(dot);
      aisleLightMeshes.push(dot);
    }
  }

  // Side walls with real open window cutouts (lower dado + upper spandrel + pillars between windows)
  const windowZs = [-7.2, -5.0, -2.8, -0.6, 1.6, 3.8, 6.0];
  for (const side of [-1, 1]) {
    const wx = side * halfW;
    // Lower wall panel below windows
    const lowWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.96, cabinLen)), wallMat);
    lowWall.position.set(wx, 0.48, 0);
    cabinPivot.add(lowWall);

    // Upper curved soffit above windows
    const highWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 1.05, cabinLen)), wallMat);
    highWall.position.set(wx - side * 0.04, 2.42, 0);
    cabinPivot.add(highWall);

    // Window frame mullions between windows
    const pillarXs = [-9.1, -6.1, -3.9, -1.7, 0.5, 2.7, 4.9, 7.1, 9.1];
    for (const pz of pillarXs) {
      const pillar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.98, 1.25)), trimMat);
      pillar.position.set(wx, 1.45, pz);
      cabinPivot.add(pillar);
    }

    // Subtle tinted window glazing panes
    const glassMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xdbeafe,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
      }),
    );
    for (const wz of windowZs) {
      const pane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.95, 0.88)), glassMat);
      pane.position.set(wx - side * 0.09, 1.45, wz);
      pane.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
      cabinPivot.add(pane);

      // Rounded silver bezel rim
      const frameTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.06, 1.02)), trimMat);
      frameTop.position.set(wx - side * 0.06, 1.9, wz);
      const frameBot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.06, 1.02)), trimMat);
      frameBot.position.set(wx - side * 0.06, 1.0, wz);
      cabinPivot.add(frameTop, frameBot);
    }

    // Overhead luggage bins along left & right ceiling
    for (let bz = -7.6; bz <= 7.6; bz += 3.05) {
      const bin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 0.56, 2.86)), trimMat);
      bin.position.set(side * 1.82, 2.52, bz);
      bin.rotation.z = side * 0.18;
      cabinPivot.add(bin);
      const latch = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.05, 0.45)), armMat);
      latch.position.set(side * 1.38, 2.28, bz);
      cabinPivot.add(latch);
    }
  }

  // Front Cockpit Bulkhead + Back Galley Wall
  const bulkhead = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(halfW * 2.15, 3.0, 0.25)), wallMat);
  bulkhead.position.set(0, 1.5, -9.65);
  const backWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(halfW * 2.15, 3.0, 0.25)), wallMat);
  backWall.position.set(0, 1.5, 9.65);
  cabinPivot.add(bulkhead, backWall);

  // Cockpit door with metallic handle
  const door = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.92, 2.08, 0.08)), armMat);
  door.position.set(0, 1.04, -9.5);
  cabinPivot.add(door);

  // Dynamic Overhead Flight Route Screen
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 640;
  screenCanvas.height = 256;
  drawBulkheadScreen(screenCanvas, 'HY-041', 'Toshkent', 'Samarqand');
  const screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  ownedTexs.push(screenTex);
  const screenMat = trackMat(new THREE.MeshBasicMaterial({ map: screenTex }));
  const screenMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.1, 0.84)), screenMat);
  screenMesh.position.set(0, 2.38, -9.48);
  cabinPivot.add(screenMesh);

  // Glowing Seatbelt Sign near ceiling
  const seatbeltMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
  const seatbeltSign = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.7, 0.14, 0.14)), seatbeltMat);
  seatbeltSign.position.set(0, 2.74, -4.6);
  cabinPivot.add(seatbeltSign);

  // 8 Rows of sculpted Blue Airline Seats + Seated Passengers
  const seatRowZs = [-7.2, -5.0, -2.8, -0.6, 1.6, 3.8, 6.0, 8.0];
  const passengerColors = [0x0f766e, 0xe11d48, 0xf59e0b, 0x3b82f6, 0x7c3aed, 0x10b981, 0x475569];
  const passengers: THREE.Group[] = [];

  for (let r = 0; r < seatRowZs.length; r += 1) {
    const rz = seatRowZs[r];
    for (const side of [-1, 1]) {
      for (const offset of [0, 1]) {
        const sx = side * (0.95 + offset * 0.68);
        const seatGroup = new THREE.Group();
        seatGroup.position.set(sx, 0, rz);

        // Base legs
        const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.36, 0.36)), armMat);
        leg.position.y = 0.18;
        // Seat cushion
        const cushion = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.14, 0.54)), seatMat);
        cushion.position.set(0, 0.42, 0);
        // Sculpted reclined backrest
        const back = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.54, 0.78, 0.13)), seatMat);
        back.position.set(0, 0.84, 0.24);
        back.rotation.x = 0.12;
        // Crisp white headrest cover
        const anti = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.44, 0.26, 0.04)), headrestMat);
        anti.position.set(0, 1.12, 0.18);
        anti.rotation.x = 0.12;
        // Armrest
        const arm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.07, 0.48)), armMat);
        arm.position.set(side * 0.28, 0.62, 0.02);

        seatGroup.add(leg, cushion, back, anti, arm);
        cabinPivot.add(seatGroup);

        // Populate realistic passengers in several seats (leave row 3 window seat open for player's view)
        const skipPlayerSeat = r === 3 && side === -1 && offset === 1;
        if (!skipPlayerSeat && (r * 3 + offset + (side > 0 ? 1 : 0)) % 2 === 0) {
          const pax = buildSeatedPassenger(
            passengerColors[(r + offset * 2 + (side > 0 ? 3 : 0)) % passengerColors.length],
            (r + offset) % 2 === 0 ? 0x1e293b : 0x5c3a21,
          );
          pax.position.set(sx, 0, rz);
          cabinPivot.add(pax);
          passengers.push(pax);
        }
      }
    }
  }

  // Animated Flight Attendant NPC walking up & down the central aisle with a service trolley
  const attendant = new THREE.Group();
  const uniMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0e7490, roughness: 0.52 }));
  const scarfMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 }));
  const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.65 }));

  const aLegsL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.66, 0.16)), uniMat);
  aLegsL.position.set(-0.1, 0.33, 0);
  const aLegsR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.66, 0.16)), uniMat);
  aLegsR.position.set(0.1, 0.33, 0);
  const aTorso = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.38, 0.56, 0.24)), uniMat);
  aTorso.position.y = 0.94;
  const aScarf = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.14, 0.035, 6, 12)), scarfMat);
  aScarf.rotation.x = Math.PI / 2;
  aScarf.position.y = 1.24;
  const aHead = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.15, 10, 8)), skinMat);
  aHead.position.y = 1.44;
  const aCap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.09, 0.22)), uniMat);
  aCap.position.set(0, 1.59, -0.02);

  // Beverage service cart right in front of attendant
  const cartBody = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.46, 0.88, 0.72)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.72, roughness: 0.3 })),
  );
  cartBody.position.set(0, 0.44, -0.68);
  const cup = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.05, 0.04, 0.12, 8)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 })),
  );
  cup.position.set(0.08, 0.94, -0.62);

  attendant.add(aLegsL, aLegsR, aTorso, aScarf, aHead, aCap, cartBody, cup);
  attendant.position.set(0, 0, -2.5);
  cabinPivot.add(attendant);

  // Exterior Airplane Wing + Turbine Engine + Nav Strobe (visible right outside LEFT window!)
  const wingMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.72, roughness: 0.26 }));
  const wingMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.5, 0.18, 3.6)), wingMat);
  wingMesh.position.set(-7.6, 0.78, 0.6);
  wingMesh.rotation.y = 0.24;
  wingMesh.rotation.z = 0.04;
  cabinPivot.add(wingMesh);

  const engineCowling = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.68, 0.62, 2.4, 16)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.55, roughness: 0.32 })),
  );
  engineCowling.rotation.x = Math.PI / 2;
  engineCowling.position.set(-5.8, 0.34, -1.2);
  cabinPivot.add(engineCowling);

  // Spinning jet turbine fan blades & warm rear exhaust glow ring
  const turbineFan = new THREE.Group();
  turbineFan.position.set(-5.8, 0.34, -2.38);
  const fanMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.25 }));
  for (let bi = 0; bi < 6; bi++) {
    const blade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 1.18, 0.04)), fanMat);
    blade.rotation.z = (bi / 6) * Math.PI;
    turbineFan.add(blade);
  }
  cabinPivot.add(turbineFan);

  const jetGlowMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 }),
  );
  const jetExhaust = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.28, 0.56, 16)), jetGlowMat);
  jetExhaust.position.set(-5.8, 0.34, 0.02);
  cabinPivot.add(jetExhaust);

  // Exterior rushing air/light speed streaks past windows
  const streakMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.42 }),
  );
  const speedStreaks: Array<{ mesh: THREE.Mesh; speed: number }> = [];
  for (let si = 0; si < 18; si++) {
    const side = si % 2 === 0 ? -1 : 1;
    const sm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.06, 3.6)), streakMat);
    sm.position.set(side * (4.2 + Math.random() * 6), 0.8 + Math.random() * 2.2, (Math.random() - 0.5) * 44);
    cabinPivot.add(sm);
    speedStreaks.push({ mesh: sm, speed: 24 + Math.random() * 18 });
  }

  const strobeMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xef4444 }));
  const wingStrobe = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.18, 8, 8)), strobeMat);
  wingStrobe.position.set(-12.4, 1.05, 1.8);
  cabinPivot.add(wingStrobe);

  // Exterior Sky Backdrop Wall & Scrolling 3D Cloud Puffs on BOTH sides of cabin!
  const skyDomeMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x60a5fa, side: THREE.BackSide }));
  const skySphere = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(85, 20, 14)), skyDomeMat);
  group.add(skySphere);

  const cloudMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.88 }));
  const clouds: Array<{ mesh: THREE.Mesh; baseX: number; baseY: number; speed: number }> = [];
  for (let i = 0; i < 34; i += 1) {
    const side = i % 2 === 0 ? -1 : 1;
    const cm = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(1.4 + Math.random() * 2.2, 8, 7)), cloudMat);
    const bx = side * (9 + Math.random() * 22);
    const by = -2.5 + Math.random() * 7.5;
    cm.scale.set(1.4, 0.65, 2.2 + Math.random() * 1.4);
    cm.position.set(bx, by, (Math.random() - 0.5) * 90);
    group.add(cm);
    clouds.push({ mesh: cm, baseX: bx, baseY: by, speed: 12 + Math.random() * 16 });
  }

  return {
    group,
    setRouteBanner(flightCode, origin, destination) {
      drawBulkheadScreen(screenCanvas, flightCode, origin, destination);
      screenTex.needsUpdate = true;
    },
    update(dt, elapsed, state, timeOfDay) {
      group.visible = state.phase !== 'idle' && state.phase !== 'arrived';
      if (!group.visible) return;

      // Sky color responds smoothly to day/sunset/night
      if (timeOfDay === 'night') {
        skyDomeMat.color.setHex(0x09162e);
        cloudMat.color.setHex(0x334155);
      } else if (timeOfDay === 'sunset' || timeOfDay === 'sunrise') {
        skyDomeMat.color.setHex(0xe08e68);
        cloudMat.color.setHex(0xfed7aa);
      } else {
        skyDomeMat.color.setHex(0x60a5fa);
        cloudMat.color.setHex(0xf8fafc);
      }

      // Dynamic cabin pitch + gentle roll + subtle turbulence vibration
      const turb = state.turbulence;
      const shakeX = Math.sin(elapsed * 22) * turb * 0.035;
      const shakeY = Math.cos(elapsed * 19) * turb * 0.04;
      cabinPivot.position.set(shakeX, shakeY, 0);
      cabinPivot.rotation.x = THREE.MathUtils.damp(cabinPivot.rotation.x, state.pitchRad, 3.2, dt);
      cabinPivot.rotation.z = Math.sin(elapsed * 1.3) * (0.015 + turb * 0.028);

      // Blinking red wingtip strobe
      wingStrobe.visible = Math.sin(elapsed * 7.5) > 0.35;

      // Seatbelt sign glows brightly during boarding/taxi/takeoff/landing
      const beltOn = state.phase !== 'cruising';
      seatbeltMat.color.setHex(beltOn ? 0xf59e0b : 0x22c55e);

      // Animated pulsing aisle guide lights & cabin mood lighting by flight phase
      aisleLightMat.color.setHex(state.phase === 'cruising' ? 0x38bdf8 : 0xfacc15);
      ledStripMat.color.setHex(
        state.phase === 'takeoff' || state.phase === 'landing'
          ? 0xfef3c7
          : timeOfDay === 'night'
            ? 0x60a5fa
            : 0xe0f2fe,
      );
      // Spin jet turbine fan & pulse engine glow with airspeed
      const airRatio = Math.max(0.2, state.speedKmh / 420);
      turbineFan.rotation.z += dt * (10 + airRatio * 24);
      jetGlowMat.opacity = 0.25 + airRatio * 0.55 + Math.sin(elapsed * 20) * 0.08;
      // Subtle wing lift flex during takeoff/climb
      wingMesh.rotation.z = 0.04 + Math.max(0, state.pitchRad) * 0.14 + Math.sin(elapsed * 5.2) * 0.008;

      // Exterior rushing speed streaks
      streakMat.opacity = Math.min(0.65, airRatio * 0.52);
      for (const st of speedStreaks) {
        st.mesh.position.z += st.speed * airRatio * dt;
        if (st.mesh.position.z > 24) st.mesh.position.z = -24;
      }

      // Scrolling exterior 3D clouds based on plane airspeed
      const cloudSpeedFactor = Math.max(0.15, state.speedKmh / 240);
      for (const c of clouds) {
        c.mesh.position.z += c.speed * cloudSpeedFactor * dt;
        if (c.mesh.position.z > 46) {
          c.mesh.position.z = -46;
        }
        c.mesh.position.y = c.baseY - state.pitchRad * 12;
      }

      // Animated flight attendant walking down aisle during boarding/cruising
      const walkZ = Math.sin(elapsed * 0.35) * 4.2;
      attendant.position.z = walkZ;
      const swing = Math.sin(elapsed * 4.8) * 0.16;
      aLegsL.rotation.x = swing;
      aLegsR.rotation.x = -swing;

      // Fellow passenger gentle breathing sway
      passengers.forEach((p, idx) => {
        p.position.y = Math.sin(elapsed * 1.8 + idx * 0.9) * 0.015;
      });
    },
    getCameraPose(view, elapsed, turbulence) {
      const sway = Math.sin(elapsed * 0.6) * 0.06;
      const microShake = Math.sin(elapsed * 18) * turbulence * 0.022;
      const baseY = group.position.y;
      if (view === 'window_left') {
        _camPos.set(-0.95, baseY + 1.44 + microShake, -0.45);
        _camLook.set(-6.8, baseY + 1.25 + sway * 2, -0.25);
      } else if (view === 'window_right') {
        _camPos.set(0.95, baseY + 1.44 + microShake, -0.45);
        _camLook.set(6.8, baseY + 1.32 - sway * 2, -0.2);
      } else {
        // Classic wide airplane cabin aisle interior view
        _camPos.set(sway, baseY + 1.72 + microShake, 5.4);
        _camLook.set(0, baseY + 1.42, -9.0);
      }
      return { pos: _camPos, look: _camLook };
    },
    dispose() {
      for (const g of ownedGeos) g.dispose();
      for (const m of ownedMats) m.dispose();
      for (const t of ownedTexs) t.dispose();
    },
  };
}
