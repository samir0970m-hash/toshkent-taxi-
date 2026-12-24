import * as THREE from 'three';

export interface ProceduralTextureSet {
  asphaltV: THREE.CanvasTexture;
  asphaltH: THREE.CanvasTexture;
  crosswalk: THREE.CanvasTexture;
  uzbekDome: THREE.CanvasTexture;
  hotelUzbekistan: THREE.CanvasTexture;
  glassTower: THREE.CanvasTexture;
  apartmentWarm: THREE.CanvasTexture;
  apartmentCool: THREE.CanvasTexture;
  mahallaWall: THREE.CanvasTexture;
  grass: THREE.CanvasTexture;
  sidewalk: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  taxiSign: THREE.CanvasTexture;
  licensePlate: THREE.CanvasTexture;
  water: THREE.CanvasTexture;
  uzFlag: THREE.CanvasTexture;
  villaMarble: THREE.CanvasTexture;
  villaBrick: THREE.CanvasTexture;
  villaWood: THREE.CanvasTexture;
  villaStucco: THREE.CanvasTexture;
  roofTile: THREE.CanvasTexture;
  villaWindow: THREE.CanvasTexture;
  concreteBarrier: THREE.CanvasTexture;
  brickBump: THREE.CanvasTexture;
  dispose: () => void;
}

function finalizeColorTex(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createAsphaltCanvas(vertical: boolean): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  // Rich weathered Tashkent asphalt
  ctx.fillStyle = '#2d333d';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle grain noise
  for (let i = 0; i < 2600; i++) {
    const x = (i * 73) % 256;
    const y = (i * 139 + Math.floor(i / 256) * 19) % 256;
    const shade = 36 + ((i * 29) % 24);
    ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 10})`;
    ctx.fillRect(x, y, 2, 2);
  }

  ctx.save();
  if (!vertical) {
    ctx.translate(128, 128);
    ctx.rotate(Math.PI / 2);
    ctx.translate(-128, -128);
  }

  // Outer edge white lines
  ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
  ctx.fillRect(10, 0, 6, 256);
  ctx.fillRect(240, 0, 6, 256);

  // Center double yellow-amber line
  ctx.fillStyle = 'rgba(245, 183, 0, 0.9)';
  ctx.fillRect(122, 0, 4, 256);
  ctx.fillRect(130, 0, 4, 256);

  // Lane dashes
  ctx.fillStyle = 'rgba(241, 245, 249, 0.72)';
  for (let y = 8; y < 256; y += 64) {
    ctx.fillRect(68, y, 4, 34);
    ctx.fillRect(184, y, 4, 34);
  }
  ctx.restore();
  return c;
}

function createCrosswalkCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#2c323b';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1200; i++) {
    const shade = 38 + (i % 18);
    ctx.fillStyle = `rgb(${shade},${shade + 3},${shade + 8})`;
    ctx.fillRect((i * 53) % 256, (i * 97) % 256, 2, 2);
  }
  // Subtle rounded edge markings
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.28)';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 236, 236);
  return c;
}

function createUzbekDomeCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#06b6d4');
  grad.addColorStop(0.55, '#0891b2');
  grad.addColorStop(1, '#0e7490');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Geometric ribbed glaze pattern
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 2;
  for (let x = 0; x < 512; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }

  // Ornamental gold & cobalt Uzbek bands
  for (const bandY of [186, 218]) {
    ctx.fillStyle = '#0f3d73';
    ctx.fillRect(0, bandY, 512, 24);
    ctx.fillStyle = '#f5b700';
    for (let x = 8; x < 512; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, bandY + 12);
      ctx.lineTo(x + 9, bandY + 4);
      ctx.lineTo(x + 18, bandY + 12);
      ctx.lineTo(x + 9, bandY + 20);
      ctx.closePath();
      ctx.fill();
    }
  }
  return c;
}

function createHotelUzbekistanCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#e7dcc8';
  ctx.fillRect(0, 0, 256, 256);

  // Iconic Tashkent Hotel Uzbekistan concrete honeycomb lattice
  const cols = 8;
  const rows = 8;
  const cw = 256 / cols;
  const ch = 256 / rows;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const cx = col * cw;
      const cy = r * ch;
      ctx.fillStyle = '#29384a';
      ctx.fillRect(cx + 4, cy + 5, cw - 8, ch - 10);

      // Diagonal sun-breaker lattice
      ctx.strokeStyle = '#efe6d5';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx + 3, cy + 3);
      ctx.lineTo(cx + cw - 3, cy + ch - 3);
      ctx.moveTo(cx + cw - 3, cy + 3);
      ctx.lineTo(cx + 3, cy + ch - 3);
      ctx.stroke();

      // Subtle warm reflection in some windows
      if ((r * 7 + col * 11) % 5 === 0) {
        ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
        ctx.fillRect(cx + 6, cy + 7, cw - 12, ch - 14);
      }
    }
  }
  return c;
}

function createGlassTowerCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  const g = ctx.createLinearGradient(0, 0, 256, 256);
  g.addColorStop(0, '#1e3a5f');
  g.addColorStop(0.5, '#2b6cb0');
  g.addColorStop(1, '#152e4f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 256; x += 32) {
      const lit = (x * 13 + y * 29) % 7 === 0;
      ctx.fillStyle = lit ? 'rgba(253, 224, 71, 0.35)' : 'rgba(147, 197, 253, 0.14)';
      ctx.fillRect(x + 2, y + 2, 28, 28);
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 32, 32);
    }
  }
  return c;
}

function createApartmentCanvas(warm: boolean): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = warm ? '#dfd1ba' : '#cbd5e1';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle horizontal concrete bands
  for (let y = 0; y < 256; y += 32) {
    ctx.fillStyle = warm ? 'rgba(160,130,98,0.18)' : 'rgba(100,116,139,0.22)';
    ctx.fillRect(0, y, 256, 4);
  }

  for (let r = 0; r < 6; r++) {
    for (let col = 0; col < 5; col++) {
      const x = 14 + col * 48;
      const y = 14 + r * 40;
      const isLit = (r * 5 + col * 11 + (warm ? 1 : 2)) % 6 === 0;
      ctx.fillStyle = isLit ? '#f5c451' : '#334155';
      ctx.fillRect(x, y, 30, 22);
      ctx.strokeStyle = warm ? '#f7f1e3' : '#f1f5f9';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 30, 22);
      // Small balcony ledge
      ctx.fillStyle = warm ? '#c7b299' : '#94a3b8';
      ctx.fillRect(x - 3, y + 22, 36, 4);
    }
  }
  return c;
}

function createMahallaWallCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#e7d5b7';
  ctx.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 1400; i++) {
    const shade = 205 + (i % 28);
    ctx.fillStyle = `rgba(${shade}, ${shade - 18}, ${shade - 45}, 0.28)`;
    ctx.fillRect((i * 47) % 256, (i * 83) % 128, 3, 2);
  }
  // Carved wooden doors / arched windows
  ctx.fillStyle = '#7c4a21';
  ctx.fillRect(36, 44, 28, 56);
  ctx.fillStyle = '#0d9488';
  ctx.fillRect(156, 48, 32, 26);
  ctx.strokeStyle = '#d4a35a';
  ctx.lineWidth = 3;
  ctx.strokeRect(156, 48, 32, 26);
  return c;
}

function createGrassCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#5c8c46';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const g = 115 + (i * 19) % 45;
    const r = 74 + (i * 13) % 30;
    const b = 52 + (i * 11) % 20;
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect((i * 61) % 256, (i * 107) % 256, 3, 3);
  }
  return c;
}

function createSidewalkCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#c8c3b8';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = 'rgba(100, 96, 86, 0.35)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 128; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 128);
    ctx.stroke();
  }
  for (let y = 0; y <= 128; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(128, y);
    ctx.stroke();
  }
  return c;
}

function createContactShadowCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 12, 64, 64, 62);
  grad.addColorStop(0, 'rgba(6, 10, 18, 0.65)');
  grad.addColorStop(0.58, 'rgba(6, 10, 18, 0.32)');
  grad.addColorStop(1, 'rgba(6, 10, 18, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return c;
}

function createTaxiSignCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 96;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, 256, 96);

  // Classic checkers along sides
  ctx.fillStyle = '#111827';
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(i * 12, 8 + (i % 2) * 12, 12, 12);
    ctx.fillRect(208 + i * 12, 8 + (i % 2) * 12, 12, 12);
    ctx.fillRect(i * 12, 64 + ((i + 1) % 2) * 12, 12, 12);
    ctx.fillRect(208 + i * 12, 64 + ((i + 1) % 2) * 12, 12, 12);
  }
  ctx.font = 'bold 48px Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('TAXI', 128, 50);
  return c;
}

function createLicensePlateCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 64);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 60);

  // Region 01 (Toshkent) divider
  ctx.fillRect(62, 0, 3, 64);
  // Uzbekistan tiny flag bar on right
  ctx.fillStyle = '#0ea5e9';
  ctx.fillRect(216, 10, 30, 12);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(216, 22, 30, 10);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(216, 32, 30, 12);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 34px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('01', 32, 34);
  ctx.font = 'bold 30px monospace';
  ctx.fillText('T 777 AA', 138, 34);
  return c;
}

function createWaterCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 256, 256);
  g.addColorStop(0, '#0284c7');
  g.addColorStop(0.5, '#0ea5e9');
  g.addColorStop(1, '#0891b2');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 3;
  for (let y = 16; y < 256; y += 32) {
    ctx.beginPath();
    for (let x = 0; x <= 256; x += 32) {
      const yy = y + Math.sin((x / 256) * Math.PI * 4) * 5;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  return c;
}

function createUzFlagCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0099b5';
  ctx.fillRect(0, 0, 256, 40);
  ctx.fillStyle = '#ce1126';
  ctx.fillRect(0, 40, 256, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 44, 256, 40);
  ctx.fillStyle = '#ce1126';
  ctx.fillRect(0, 84, 256, 4);
  ctx.fillStyle = '#1eb53a';
  ctx.fillRect(0, 88, 256, 40);
  // Crescent & stars
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(30, 20, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0099b5';
  ctx.beginPath();
  ctx.arc(35, 20, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  for (let r = 0; r < 3; r++) {
    for (let col = 0; col < 5 - (r === 2 ? 0 : r === 1 ? 1 : 2); col++) {
      const sx = 66 - (2 - r) * 8 + col * 12;
      const sy = 10 + r * 10;
      ctx.fillRect(sx, sy, 4, 4);
    }
  }
  return c;
}

function createTravertineMarbleCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#efe9dc';
  ctx.fillRect(0, 0, 256, 256);
  // Subtle natural stone veining
  for (let i = 0; i < 42; i++) {
    const y = (i * 19) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(186, 171, 148, 0.28)' : 'rgba(255, 252, 245, 0.32)';
    ctx.fillRect(0, y, 256, 2 + (i % 4));
  }
  // Ashlar stone slab joints
  ctx.strokeStyle = 'rgba(148, 134, 114, 0.42)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    const y = row * 64;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
    const off = (row % 2) * 64;
    for (let col = 0; col < 2; col++) {
      const x = (off + col * 128) % 256;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 64);
      ctx.stroke();
    }
  }
  return c;
}

function createBrickWallCanvas(bump = false): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bump ? '#444444' : '#cfc6b8';
  ctx.fillRect(0, 0, 256, 256);
  const rows = 12;
  const cols = 4;
  const rh = 256 / rows;
  const cw = 256 / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw / 2);
    for (let col = -1; col <= cols; col++) {
      const bx = col * cw + off + 2;
      const by = r * rh + 2;
      const shade = ((r * 17 + col * 31 + 100) % 26) - 13;
      if (bump) {
        const v = 200 + shade;
        ctx.fillStyle = `rgb(${v},${v},${v})`;
      } else {
        ctx.fillStyle = `rgb(${180 + shade}, ${112 + Math.floor(shade * 0.7)}, ${80 + Math.floor(shade * 0.6)})`;
      }
      ctx.fillRect(bx, by, cw - 4, rh - 4);
    }
  }
  return c;
}

function createWoodSlatCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#3b2416';
  ctx.fillRect(0, 0, 256, 256);
  const slats = 16;
  const sw = 256 / slats;
  for (let i = 0; i < slats; i++) {
    const shade = ((i * 19) % 24) - 12;
    ctx.fillStyle = `rgb(${142 + shade}, ${92 + Math.floor(shade * 0.7)}, ${54 + Math.floor(shade * 0.5)})`;
    ctx.fillRect(i * sw + 1.5, 0, sw - 3, 256);
    ctx.fillStyle = 'rgba(255,220,175,0.08)';
    ctx.fillRect(i * sw + 2, 0, 2, 256);
  }
  return c;
}

function createStuccoCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f5f1e8';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i++) {
    const x = (i * 67) % 256;
    const y = (i * 113 + Math.floor(i / 256) * 29) % 256;
    const s = 232 + (i % 20);
    ctx.fillStyle = `rgba(${s},${s - 4},${s - 10},0.28)`;
    ctx.fillRect(x, y, 2, 2);
  }
  return c;
}

function createRoofTileCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#5c2614';
  ctx.fillRect(0, 0, 256, 256);
  const rows = 10;
  const cols = 10;
  const rh = 256 / rows;
  const cw = 256 / cols;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const shade = ((r * 13 + col * 7) % 18) - 9;
      ctx.fillStyle = `rgb(${155 + shade}, ${66 + Math.floor(shade * 0.5)}, ${38 + Math.floor(shade * 0.4)})`;
      ctx.fillRect(col * cw + 1, r * rh + 1, cw - 2, rh - 2);
      ctx.fillStyle = 'rgba(255,210,180,0.16)';
      ctx.fillRect(col * cw + 2, r * rh + 2, cw - 4, 4);
      ctx.fillStyle = 'rgba(30,10,5,0.28)';
      ctx.fillRect(col * cw, (r + 1) * rh - 3, cw, 3);
    }
  }
  return c;
}

function createVillaWindowCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 128, 128);
  g.addColorStop(0, '#1e3a5f');
  g.addColorStop(0.45, '#3b6ea5');
  g.addColorStop(0.55, '#1e293b');
  g.addColorStop(1, '#334155');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  // Subtle interior curtain hint + diagonal reflection
  ctx.fillStyle = 'rgba(255, 240, 200, 0.18)';
  ctx.fillRect(8, 8, 22, 112);
  ctx.fillRect(98, 8, 22, 112);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.moveTo(0, 96);
  ctx.lineTo(96, 0);
  ctx.lineTo(118, 0);
  ctx.lineTo(0, 118);
  ctx.closePath();
  ctx.fill();
  // Dark aluminum mullions
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 122, 122);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(64, 0);
  ctx.lineTo(64, 128);
  ctx.stroke();
  return c;
}

function createConcreteBarrierCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, 256, 64);
  for (let i = 0; i < 600; i++) {
    const s = 175 + (i % 40);
    ctx.fillStyle = `rgba(${s},${s},${s},0.35)`;
    ctx.fillRect((i * 47) % 256, (i * 23) % 64, 3, 2);
  }
  // Red/white reflective chevron stripe on top edge
  for (let x = 0; x < 256; x += 64) {
    ctx.fillStyle = (x / 64) % 2 === 0 ? '#dc2626' : '#f8fafc';
    ctx.fillRect(x, 0, 64, 14);
  }
  ctx.fillStyle = 'rgba(51,65,85,0.35)';
  ctx.fillRect(0, 52, 256, 12);
  return c;
}

export function createProceduralTextures(renderer: THREE.WebGLRenderer): ProceduralTextureSet {
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const asphaltV = finalizeColorTex(createAsphaltCanvas(true), maxAniso, 1, 24);
  const asphaltH = finalizeColorTex(createAsphaltCanvas(false), maxAniso, 24, 1);
  const crosswalk = finalizeColorTex(createCrosswalkCanvas(), maxAniso, 1, 1);
  const uzbekDome = finalizeColorTex(createUzbekDomeCanvas(), maxAniso, 1, 1);
  const hotelUzbekistan = finalizeColorTex(createHotelUzbekistanCanvas(), maxAniso, 3, 2);
  const glassTower = finalizeColorTex(createGlassTowerCanvas(), maxAniso, 1.5, 2.5);
  const apartmentWarm = finalizeColorTex(createApartmentCanvas(true), maxAniso, 1.5, 1.5);
  const apartmentCool = finalizeColorTex(createApartmentCanvas(false), maxAniso, 1.5, 1.5);
  const mahallaWall = finalizeColorTex(createMahallaWallCanvas(), maxAniso, 2, 1);
  const grass = finalizeColorTex(createGrassCanvas(), maxAniso, 40, 40);
  const sidewalk = finalizeColorTex(createSidewalkCanvas(), maxAniso, 24, 24);
  const contactShadow = finalizeColorTex(createContactShadowCanvas(), 1, 1, 1);
  const taxiSign = finalizeColorTex(createTaxiSignCanvas(), maxAniso, 1, 1);
  const licensePlate = finalizeColorTex(createLicensePlateCanvas(), maxAniso, 1, 1);
  const water = finalizeColorTex(createWaterCanvas(), maxAniso, 2, 16);
  const uzFlag = finalizeColorTex(createUzFlagCanvas(), maxAniso, 1, 1);
  const villaMarble = finalizeColorTex(createTravertineMarbleCanvas(), maxAniso, 2, 2);
  const villaBrick = finalizeColorTex(createBrickWallCanvas(false), maxAniso, 2, 2);
  const villaWood = finalizeColorTex(createWoodSlatCanvas(), maxAniso, 1, 1);
  const villaStucco = finalizeColorTex(createStuccoCanvas(), maxAniso, 2, 2);
  const roofTile = finalizeColorTex(createRoofTileCanvas(), maxAniso, 2, 2);
  const villaWindow = finalizeColorTex(createVillaWindowCanvas(), maxAniso, 1, 1);
  const concreteBarrier = finalizeColorTex(createConcreteBarrierCanvas(), maxAniso, 4, 1);
  const brickBump = new THREE.CanvasTexture(createBrickWallCanvas(true));
  brickBump.wrapS = THREE.RepeatWrapping;
  brickBump.wrapT = THREE.RepeatWrapping;
  brickBump.repeat.set(2, 2);
  brickBump.needsUpdate = true;

  return {
    asphaltV,
    asphaltH,
    crosswalk,
    uzbekDome,
    hotelUzbekistan,
    glassTower,
    apartmentWarm,
    apartmentCool,
    mahallaWall,
    grass,
    sidewalk,
    contactShadow,
    taxiSign,
    licensePlate,
    water,
    uzFlag,
    villaMarble,
    villaBrick,
    villaWood,
    villaStucco,
    roofTile,
    villaWindow,
    concreteBarrier,
    brickBump,
    dispose: () => {
      asphaltV.dispose();
      asphaltH.dispose();
      crosswalk.dispose();
      uzbekDome.dispose();
      hotelUzbekistan.dispose();
      glassTower.dispose();
      apartmentWarm.dispose();
      apartmentCool.dispose();
      mahallaWall.dispose();
      grass.dispose();
      sidewalk.dispose();
      contactShadow.dispose();
      taxiSign.dispose();
      licensePlate.dispose();
      water.dispose();
      uzFlag.dispose();
      villaMarble.dispose();
      villaBrick.dispose();
      villaWood.dispose();
      villaStucco.dispose();
      roofTile.dispose();
      villaWindow.dispose();
      concreteBarrier.dispose();
      brickBump.dispose();
    },
  };
}
