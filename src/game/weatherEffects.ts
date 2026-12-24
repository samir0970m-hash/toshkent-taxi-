import * as THREE from 'three';
import type { WeatherMode } from './types';

function makeSnowflakeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(235,246,255,0.9)');
  g.addColorStop(0.75, 'rgba(210,232,255,0.28)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);

  // Subtle 6-point crystalline star arms
  ctx.save();
  ctx.translate(32, 32);
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -22);
    ctx.stroke();
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(-5, -18);
    ctx.moveTo(0, -13);
    ctx.lineTo(5, -18);
    ctx.stroke();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSoftMistTexture(rgb: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  g.addColorStop(0, `rgba(${rgb},0.55)`);
  g.addColorStop(0.5, `rgba(${rgb},0.22)`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePuddleTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 58);
  g.addColorStop(0, 'rgba(120,170,220,0.34)');
  g.addColorStop(0.55, 'rgba(55,100,150,0.22)');
  g.addColorStop(0.85, 'rgba(30,60,95,0.08)');
  g.addColorStop(1, 'rgba(30,60,95,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(64, 64, 56, 40, 0.25, 0, Math.PI * 2);
  ctx.fill();

  const sheen = ctx.createLinearGradient(28, 30, 92, 92);
  sheen.addColorStop(0, 'rgba(215,240,255,0.22)');
  sheen.addColorStop(0.5, 'rgba(215,240,255,0.02)');
  sheen.addColorStop(1, 'rgba(195,228,255,0.16)');
  ctx.fillStyle = sheen;
  ctx.beginPath();
  ctx.ellipse(58, 56, 36, 18, -0.2, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSnowGroundTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(128, 128, 18, 128, 128, 126);
  g.addColorStop(0, 'rgba(240,248,255,0.12)');
  g.addColorStop(0.65, 'rgba(225,240,252,0.08)');
  g.addColorStop(1, 'rgba(220,235,250,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 48; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 0.8 + Math.random() * 1.4;
    ctx.fillStyle = `rgba(255,255,255,${0.18 + Math.random() * 0.28})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface RainDrop {
  ox: number;
  y: number;
  oz: number;
  speed: number;
  scaleY: number;
}

interface SplashRing {
  ox: number;
  oz: number;
  age: number;
  duration: number;
  maxScale: number;
}

export class EnhancedWeatherSystem {
  public readonly group = new THREE.Group();
  public lightningFlash = 0;

  private readonly rainCount = 1400;
  private readonly splashCount = 110;
  private readonly puddleCount = 28;
  private readonly snowCount = 1400;
  private readonly powderCount = 850;
  private readonly glintCount = 44;

  private readonly rainMesh: THREE.InstancedMesh;
  private readonly splashMesh: THREE.InstancedMesh;
  private readonly puddleMesh: THREE.InstancedMesh;
  private readonly rainMist: THREE.Points;

  private readonly snowFlakes: THREE.Points;
  private readonly snowPowder: THREE.Points;
  private readonly snowMist: THREE.Points;
  private readonly snowGlints: THREE.Points;
  private readonly snowBlanket: THREE.Mesh;
  private readonly boltMesh: THREE.Mesh;

  private readonly rainDrops: RainDrop[] = [];
  private readonly splashes: SplashRing[] = [];
  private readonly puddles: Array<{ ox: number; oz: number; scale: number; rot: number }> = [];
  private readonly snowVelocities: Float32Array;
  private readonly snowPhases: Float32Array;
  private readonly powderVelocities: Float32Array;
  private readonly mistOffsets: Float32Array;
  private readonly snowMistOffsets: Float32Array;

  private readonly ownedGeos: THREE.BufferGeometry[] = [];
  private readonly ownedMats: THREE.Material[] = [];
  private readonly ownedTexs: THREE.Texture[] = [];

  private readonly dummy = new THREE.Object3D();
  private lightningCooldown = 6.5;
  private boltTimer = 0;

  constructor() {
    this.group.name = 'EnhancedWeatherSystem';
    this.group.visible = false;

    const snowTex = makeSnowflakeTexture();
    const rainMistTex = makeSoftMistTexture('190,215,240');
    const snowMistTex = makeSoftMistTexture('235,245,255');
    const puddleTex = makePuddleTexture();
    const snowGroundTex = makeSnowGroundTexture();
    this.ownedTexs.push(snowTex, rainMistTex, snowMistTex, puddleTex, snowGroundTex);

    // ─── 1. Heavy Slanted Rain Streaks (fine cinematic ribbons) ───
    const rainGeo = new THREE.BoxGeometry(0.024, 2.75, 0.024);
    const rainMat = new THREE.MeshBasicMaterial({
      color: 0xcce4ff,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    this.ownedGeos.push(rainGeo);
    this.ownedMats.push(rainMat);
    this.rainMesh = new THREE.InstancedMesh(rainGeo, rainMat, this.rainCount);
    this.rainMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.rainMesh.frustumCulled = false;

    for (let i = 0; i < this.rainCount; i++) {
      const near = i < this.rainCount * 0.55;
      const spread = near ? 62 : 136;
      this.rainDrops.push({
        ox: (Math.random() - 0.5) * spread,
        y: Math.random() * 52,
        oz: (Math.random() - 0.5) * spread,
        speed: near ? 34 + Math.random() * 14 : 26 + Math.random() * 12,
        scaleY: near ? 0.8 + Math.random() * 0.6 : 1.0 + Math.random() * 0.65,
      });
    }

    // ─── 2. Delicate Ground Rain Splash Ripples ───
    const splashGeo = new THREE.RingGeometry(0.11, 0.175, 16);
    splashGeo.rotateX(-Math.PI / 2);
    const splashMat = new THREE.MeshBasicMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.ownedGeos.push(splashGeo);
    this.ownedMats.push(splashMat);
    this.splashMesh = new THREE.InstancedMesh(splashGeo, splashMat, this.splashCount);
    this.splashMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.splashMesh.frustumCulled = false;

    for (let i = 0; i < this.splashCount; i++) {
      this.splashes.push({
        ox: (Math.random() - 0.5) * 72,
        oz: (Math.random() - 0.5) * 72,
        age: Math.random() * 0.55,
        duration: 0.34 + Math.random() * 0.28,
        maxScale: 1.15 + Math.random() * 1.45,
      });
    }

    // ─── 3. Wet Glistening Street Puddles ───
    const puddleGeo = new THREE.PlaneGeometry(5.6, 4.4);
    puddleGeo.rotateX(-Math.PI / 2);
    const puddleMat = new THREE.MeshBasicMaterial({
      map: puddleTex,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    });
    this.ownedGeos.push(puddleGeo);
    this.ownedMats.push(puddleMat);
    this.puddleMesh = new THREE.InstancedMesh(puddleGeo, puddleMat, this.puddleCount);
    this.puddleMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.puddleMesh.frustumCulled = false;

    for (let i = 0; i < this.puddleCount; i++) {
      this.puddles.push({
        ox: (Math.random() - 0.5) * 86,
        oz: (Math.random() - 0.5) * 86,
        scale: 0.7 + Math.random() * 1.15,
        rot: Math.random() * Math.PI * 2,
      });
    }

    // ─── 4. Low-Hanging Rain Mist / Street Spray ───
    const mistCount = 54;
    const mistPos = new Float32Array(mistCount * 3);
    this.mistOffsets = new Float32Array(mistCount * 3);
    for (let i = 0; i < mistCount; i++) {
      const ox = (Math.random() - 0.5) * 110;
      const oy = 1.4 + Math.random() * 6.5;
      const oz = (Math.random() - 0.5) * 110;
      this.mistOffsets[i * 3] = ox;
      this.mistOffsets[i * 3 + 1] = oy;
      this.mistOffsets[i * 3 + 2] = oz;
      mistPos[i * 3] = ox;
      mistPos[i * 3 + 1] = oy;
      mistPos[i * 3 + 2] = oz;
    }
    const mistGeo = new THREE.BufferGeometry();
    mistGeo.setAttribute('position', new THREE.BufferAttribute(mistPos, 3));
    const mistMat = new THREE.PointsMaterial({
      map: rainMistTex,
      size: 16,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    });
    this.ownedGeos.push(mistGeo);
    this.ownedMats.push(mistMat);
    this.rainMist = new THREE.Points(mistGeo, mistMat);
    this.rainMist.frustumCulled = false;

    // ─── 5. Distant Sky Lightning Bolt Ribbon ───
    const boltGeo = new THREE.PlaneGeometry(3.2, 85);
    const boltMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.ownedGeos.push(boltGeo);
    this.ownedMats.push(boltMat);
    this.boltMesh = new THREE.Mesh(boltGeo, boltMat);
    this.boltMesh.visible = false;

    // ─── 6. Soft Crystalline Snowflakes (1400 large swirling flakes) ───
    const snowPos = new Float32Array(this.snowCount * 3);
    this.snowVelocities = new Float32Array(this.snowCount);
    this.snowPhases = new Float32Array(this.snowCount);
    for (let i = 0; i < this.snowCount; i++) {
      snowPos[i * 3] = (Math.random() - 0.5) * 95;
      snowPos[i * 3 + 1] = Math.random() * 44;
      snowPos[i * 3 + 2] = (Math.random() - 0.5) * 95;
      this.snowVelocities[i] = 3.2 + Math.random() * 3.8;
      this.snowPhases[i] = Math.random() * Math.PI * 2;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
    const snowMat = new THREE.PointsMaterial({
      map: snowTex,
      size: 1.05,
      color: 0xffffff,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    });
    this.ownedGeos.push(snowGeo);
    this.ownedMats.push(snowMat);
    this.snowFlakes = new THREE.Points(snowGeo, snowMat);
    this.snowFlakes.frustumCulled = false;

    // ─── 7. Deep Background Powder Snow Veil (850 small flakes) ───
    const powderPos = new Float32Array(this.powderCount * 3);
    this.powderVelocities = new Float32Array(this.powderCount);
    for (let i = 0; i < this.powderCount; i++) {
      powderPos[i * 3] = (Math.random() - 0.5) * 145;
      powderPos[i * 3 + 1] = Math.random() * 52;
      powderPos[i * 3 + 2] = (Math.random() - 0.5) * 145;
      this.powderVelocities[i] = 1.9 + Math.random() * 2.2;
    }
    const powderGeo = new THREE.BufferGeometry();
    powderGeo.setAttribute('position', new THREE.BufferAttribute(powderPos, 3));
    const powderMat = new THREE.PointsMaterial({
      map: snowTex,
      size: 0.52,
      color: 0xe6f2ff,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    this.ownedGeos.push(powderGeo);
    this.ownedMats.push(powderMat);
    this.snowPowder = new THREE.Points(powderGeo, powderMat);
    this.snowPowder.frustumCulled = false;

    // ─── 8. Low Drifting Snow Mist & Ground Frost Blanket ───
    const sMistCount = 46;
    const sMistPos = new Float32Array(sMistCount * 3);
    this.snowMistOffsets = new Float32Array(sMistCount * 3);
    for (let i = 0; i < sMistCount; i++) {
      const ox = (Math.random() - 0.5) * 105;
      const oy = 1.0 + Math.random() * 4.5;
      const oz = (Math.random() - 0.5) * 105;
      this.snowMistOffsets[i * 3] = ox;
      this.snowMistOffsets[i * 3 + 1] = oy;
      this.snowMistOffsets[i * 3 + 2] = oz;
      sMistPos[i * 3] = ox;
      sMistPos[i * 3 + 1] = oy;
      sMistPos[i * 3 + 2] = oz;
    }
    const sMistGeo = new THREE.BufferGeometry();
    sMistGeo.setAttribute('position', new THREE.BufferAttribute(sMistPos, 3));
    const sMistMat = new THREE.PointsMaterial({
      map: snowMistTex,
      size: 18,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });
    this.ownedGeos.push(sMistGeo);
    this.ownedMats.push(sMistMat);
    this.snowMist = new THREE.Points(sMistGeo, sMistMat);
    this.snowMist.frustumCulled = false;

    const blanketGeo = new THREE.PlaneGeometry(165, 165);
    blanketGeo.rotateX(-Math.PI / 2);
    const blanketMat = new THREE.MeshBasicMaterial({
      map: snowGroundTex,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });
    this.ownedGeos.push(blanketGeo);
    this.ownedMats.push(blanketMat);
    this.snowBlanket = new THREE.Mesh(blanketGeo, blanketMat);
    this.snowBlanket.position.y = 0.03;

    // ─── 9. Subtle Sparkling Snow Glints on Streets ───
    const glintPos = new Float32Array(this.glintCount * 3);
    for (let i = 0; i < this.glintCount; i++) {
      glintPos[i * 3] = (Math.random() - 0.5) * 76;
      glintPos[i * 3 + 1] = 0.14;
      glintPos[i * 3 + 2] = (Math.random() - 0.5) * 76;
    }
    const glintGeo = new THREE.BufferGeometry();
    glintGeo.setAttribute('position', new THREE.BufferAttribute(glintPos, 3));
    const glintMat = new THREE.PointsMaterial({
      map: snowTex,
      size: 0.42,
      color: 0xffffff,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.ownedGeos.push(glintGeo);
    this.ownedMats.push(glintMat);
    this.snowGlints = new THREE.Points(glintGeo, glintMat);
    this.snowGlints.frustumCulled = false;

    this.group.add(
      this.rainMesh,
      this.splashMesh,
      this.puddleMesh,
      this.rainMist,
      this.boltMesh,
      this.snowFlakes,
      this.snowPowder,
      this.snowMist,
      this.snowBlanket,
      this.snowGlints,
    );
  }

  public setWeather(weather: WeatherMode): void {
    const isRain = weather === 'rain';
    const isSnow = weather === 'snow';
    this.group.visible = isRain || isSnow;

    this.rainMesh.visible = isRain;
    this.splashMesh.visible = isRain;
    this.puddleMesh.visible = isRain;
    this.rainMist.visible = isRain;
    if (!isRain) {
      this.boltMesh.visible = false;
      this.lightningFlash = 0;
    }

    this.snowFlakes.visible = isSnow;
    this.snowPowder.visible = isSnow;
    this.snowMist.visible = isSnow;
    this.snowBlanket.visible = isSnow;
    this.snowGlints.visible = isSnow;
  }

  public update(
    dt: number,
    elapsed: number,
    weather: WeatherMode,
    centerX: number,
    centerZ: number,
    isInterior: boolean,
  ): number {
    if (weather === 'clear' || isInterior) {
      this.group.visible = false;
      this.lightningFlash = 0;
      return 0;
    }
    this.group.visible = true;

    const windX = weather === 'rain' ? Math.sin(elapsed * 0.55) * 4.5 + 3.8 : Math.sin(elapsed * 0.42) * 3.8 + 1.4;
    const windZ = weather === 'rain' ? 1.8 : Math.cos(elapsed * 0.35) * 2.2;

    if (weather === 'rain') {
      // 1. Slanted wind-driven rain streaks
      const tiltX = 0.14;
      const tiltZ = -0.18 - Math.sin(elapsed * 0.55) * 0.05;
      for (let i = 0; i < this.rainCount; i++) {
        const d = this.rainDrops[i];
        d.y -= d.speed * dt;
        d.ox += windX * dt;
        d.oz += windZ * dt;
        const half = i < this.rainCount * 0.55 ? 29 : 66;
        if (d.y < 0.1) {
          d.y = 36 + Math.random() * 18;
          d.ox = (Math.random() - 0.5) * half * 2;
          d.oz = (Math.random() - 0.5) * half * 2;
        }
        if (d.ox > half) d.ox -= half * 2;
        if (d.ox < -half) d.ox += half * 2;
        if (d.oz > half) d.oz -= half * 2;
        if (d.oz < -half) d.oz += half * 2;

        this.dummy.position.set(centerX + d.ox, d.y, centerZ + d.oz);
        this.dummy.rotation.set(tiltX, 0, tiltZ);
        this.dummy.scale.set(1, d.scaleY, 1);
        this.dummy.updateMatrix();
        this.rainMesh.setMatrixAt(i, this.dummy.matrix);
      }
      this.rainMesh.instanceMatrix.needsUpdate = true;

      // 2. Ground splash ripples
      for (let i = 0; i < this.splashCount; i++) {
        const s = this.splashes[i];
        s.age += dt;
        if (s.age >= s.duration) {
          s.age = 0;
          s.ox = (Math.random() - 0.5) * 68;
          s.oz = (Math.random() - 0.5) * 68;
          s.duration = 0.34 + Math.random() * 0.28;
        }
        const p = s.age / s.duration;
        const sc = 0.3 + p * s.maxScale;
        this.dummy.position.set(centerX + s.ox, 0.14, centerZ + s.oz);
        this.dummy.rotation.set(0, 0, 0);
        this.dummy.scale.set(sc, sc, sc);
        this.dummy.updateMatrix();
        this.splashMesh.setMatrixAt(i, this.dummy.matrix);
      }
      this.splashMesh.instanceMatrix.needsUpdate = true;

      // 3. Snap puddles onto a world-anchored grid around the player so they don't slide!
      const gridStep = 14;
      const snapX = Math.round(centerX / gridStep) * gridStep;
      const snapZ = Math.round(centerZ / gridStep) * gridStep;
      for (let i = 0; i < this.puddleCount; i++) {
        const pd = this.puddles[i];
        this.dummy.position.set(snapX + pd.ox, 0.085, snapZ + pd.oz);
        this.dummy.rotation.set(0, pd.rot, 0);
        this.dummy.scale.setScalar(pd.scale);
        this.dummy.updateMatrix();
        this.puddleMesh.setMatrixAt(i, this.dummy.matrix);
      }
      this.puddleMesh.instanceMatrix.needsUpdate = true;

      // 4. Low drifting rain mist
      const mPos = this.rainMist.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < mPos.count; i++) {
        const bx = this.mistOffsets[i * 3];
        const by = this.mistOffsets[i * 3 + 1];
        const bz = this.mistOffsets[i * 3 + 2];
        const wx = ((bx + elapsed * 7.5 + 55) % 110) - 55;
        mPos.setXYZ(i, centerX + wx, by + Math.sin(elapsed * 0.8 + i) * 0.35, centerZ + bz);
      }
      mPos.needsUpdate = true;

      // 5. Dynamic Storm Lightning Flash
      this.lightningCooldown -= dt;
      if (this.lightningCooldown <= 0) {
        this.lightningCooldown = 7.5 + Math.random() * 8.5;
        this.lightningFlash = 0.95;
        this.boltTimer = 0.22;
        const angle = Math.random() * Math.PI * 2;
        this.boltMesh.position.set(
          centerX + Math.cos(angle) * 140,
          44,
          centerZ + Math.sin(angle) * 140,
        );
        this.boltMesh.rotation.set(0, -angle + Math.PI / 2, (Math.random() - 0.5) * 0.25);
        this.boltMesh.visible = true;
      }
      if (this.lightningFlash > 0) {
        this.lightningFlash = Math.max(0, this.lightningFlash - dt * 3.4);
      }
      if (this.boltTimer > 0) {
        this.boltTimer = Math.max(0, this.boltTimer - dt);
        this.boltMesh.visible = this.boltTimer > 0;
      }
      return this.lightningFlash;
    }

    // ─── SNOW MODE ───
    // 1. Primary swirling crystalline flakes
    const sPos = this.snowFlakes.geometry.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < this.snowCount; i++) {
      let x = sPos.getX(i);
      let y = sPos.getY(i);
      let z = sPos.getZ(i);
      const ph = this.snowPhases[i];
      y -= this.snowVelocities[i] * dt;
      x += (windX + Math.sin(elapsed * 1.65 + ph) * 2.1) * dt;
      z += (windZ + Math.cos(elapsed * 1.25 + ph) * 1.6) * dt;
      if (y < 0.1) y = 42;
      if (x > 48) x -= 96;
      if (x < -48) x += 96;
      if (z > 48) z -= 96;
      if (z < -48) z += 96;
      sPos.setXYZ(i, x, y, z);
    }
    sPos.needsUpdate = true;
    this.snowFlakes.position.set(centerX, 0, centerZ);

    // 2. Deep background powder veil
    const pPos = this.snowPowder.geometry.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < this.powderCount; i++) {
      let x = pPos.getX(i);
      let y = pPos.getY(i);
      let z = pPos.getZ(i);
      y -= this.powderVelocities[i] * dt;
      x += windX * 0.65 * dt;
      z += windZ * 0.55 * dt;
      if (y < 0.2) y = 50;
      if (x > 72) x -= 144;
      if (x < -72) x += 144;
      if (z > 72) z -= 144;
      if (z < -72) z += 144;
      pPos.setXYZ(i, x, y, z);
    }
    pPos.needsUpdate = true;
    this.snowPowder.position.set(centerX, 0, centerZ);

    // 3. Drifting ground snow mist
    const smPos = this.snowMist.geometry.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < smPos.count; i++) {
      const bx = this.snowMistOffsets[i * 3];
      const by = this.snowMistOffsets[i * 3 + 1];
      const bz = this.snowMistOffsets[i * 3 + 2];
      const wx = ((bx + elapsed * 4.8 + 52) % 104) - 52;
      smPos.setXYZ(i, centerX + wx, by + Math.sin(elapsed * 0.7 + i) * 0.3, centerZ + bz);
    }
    smPos.needsUpdate = true;

    // 4. World-centered subtle frost veil + shimmering snow glints
    this.snowBlanket.position.set(centerX, 0.03, centerZ);
    const gMat = this.snowGlints.material as THREE.PointsMaterial;
    gMat.opacity = 0.25 + 0.28 * Math.abs(Math.sin(elapsed * 2.8));
    this.snowGlints.position.set(Math.round(centerX / 10) * 10, 0, Math.round(centerZ / 10) * 10);

    return 0;
  }

  public dispose(): void {
    for (const g of this.ownedGeos) g.dispose();
    for (const m of this.ownedMats) m.dispose();
    for (const t of this.ownedTexs) t.dispose();
  }
}
