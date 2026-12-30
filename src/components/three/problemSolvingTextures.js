import * as THREE from 'three';

/* ════════════════════════════════════════════════════════════════
   SEEDED PRNG (deterministic organic plaster/wood textures)
   ════════════════════════════════════════════════════════════════ */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ════════════════════════════════════════════════════════════════
   PBR CANVAS TEXTURES (Albedo + Bump + Roughness)
   ════════════════════════════════════════════════════════════════ */
export function createLimewashTextures({
  baseRgb = [232, 218, 200],
  mottleStrength = 12,
  repeat = 2,
  seed = 101,
  baseRoughness = 0.88,
  size = 512,
} = {}) {
  const rand = mulberry32(seed);

  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const cCtx = cCanvas.getContext('2d');

  const bCanvas = document.createElement('canvas');
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d');

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d');

  cCtx.fillStyle = `rgb(${baseRgb[0]}, ${baseRgb[1]}, ${baseRgb[2]})`;
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const rVal = Math.round(baseRoughness * 255);
  rCtx.fillStyle = `rgb(${rVal}, ${rVal}, ${rVal})`;
  rCtx.fillRect(0, 0, size, size);

  // Organic limewash trowel clouds
  for (let i = 0; i < 180; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const rad = 22 + rand() * 78;
    const delta = (rand() - 0.5) * mottleStrength * 1.5;

    const rr = Math.min(255, Math.max(0, Math.round(baseRgb[0] + delta)));
    const gg = Math.min(255, Math.max(0, Math.round(baseRgb[1] + delta * 0.93)));
    const bb = Math.min(255, Math.max(0, Math.round(baseRgb[2] + delta * 0.85)));

    const grad = cCtx.createRadialGradient(cx, cy, 2, cx, cy, rad);
    grad.addColorStop(0, `rgba(${rr}, ${gg}, ${bb}, 0.28)`);
    grad.addColorStop(1, `rgba(${rr}, ${gg}, ${bb}, 0)`);
    cCtx.fillStyle = grad;
    cCtx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);

    const bShade = Math.min(255, Math.max(0, Math.round(128 + delta * 3.2)));
    const bGrad = bCtx.createRadialGradient(cx, cy, 2, cx, cy, rad);
    bGrad.addColorStop(0, `rgba(${bShade}, ${bShade}, ${bShade}, 0.24)`);
    bGrad.addColorStop(1, 'rgba(128,128,128,0)');
    bCtx.fillStyle = bGrad;
    bCtx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);

    const rShade = Math.min(255, Math.max(150, Math.round(rVal - delta * 1.6)));
    const rGrad = rCtx.createRadialGradient(cx, cy, 2, cx, cy, rad);
    rGrad.addColorStop(0, `rgba(${rShade}, ${rShade}, ${rShade}, 0.24)`);
    rGrad.addColorStop(1, `rgba(${rVal}, ${rVal}, ${rVal}, 0)`);
    rCtx.fillStyle = rGrad;
    rCtx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
  }

  // Subtle curved trowel sweep arcs
  cCtx.save();
  bCtx.save();
  for (let i = 0; i < 40; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rx = 26 + rand() * 48;
    const light = rand() > 0.5;
    cCtx.strokeStyle = light ? 'rgba(255, 248, 238, 0.09)' : 'rgba(110, 82, 58, 0.07)';
    cCtx.lineWidth = 4 + rand() * 8;
    cCtx.beginPath();
    cCtx.arc(x, y, rx, rand() * Math.PI, rand() * Math.PI + 1.1);
    cCtx.stroke();

    bCtx.strokeStyle = light ? 'rgba(155,155,155,0.16)' : 'rgba(105,105,105,0.16)';
    bCtx.lineWidth = 4 + rand() * 8;
    bCtx.beginPath();
    bCtx.arc(x, y, rx, rand() * Math.PI, rand() * Math.PI + 1.1);
    bCtx.stroke();
  }
  cCtx.restore();
  bCtx.restore();

  // Fine mineral grain
  const cImg = cCtx.getImageData(0, 0, size, size);
  const bImg = bCtx.getImageData(0, 0, size, size);
  const rImg = rCtx.getImageData(0, 0, size, size);
  for (let i = 0; i < cImg.data.length; i += 4) {
    const n = (rand() - 0.5) * 6.5;
    cImg.data[i] = Math.min(255, Math.max(0, cImg.data[i] + n));
    cImg.data[i + 1] = Math.min(255, Math.max(0, cImg.data[i + 1] + n));
    cImg.data[i + 2] = Math.min(255, Math.max(0, cImg.data[i + 2] + n));

    const bv = Math.min(255, Math.max(0, bImg.data[i] + n * 3.0));
    bImg.data[i] = bImg.data[i + 1] = bImg.data[i + 2] = bv;

    const rv = Math.min(255, Math.max(120, rImg.data[i] + n * 1.8));
    rImg.data[i] = rImg.data[i + 1] = rImg.data[i + 2] = rv;
  }
  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeat, repeat);

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(repeat, repeat);

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(repeat, repeat);

  return { map, bumpMap, roughnessMap };
}

export function createTerracottaTextures(repeat = 1.6, seed = 202) {
  return createLimewashTextures({
    baseRgb: [194, 114, 78],
    mottleStrength: 18,
    repeat,
    seed,
    baseRoughness: 0.9,
    size: 512,
  });
}

export function createHoneyOakTextures({
  baseHex = '#C28C5C',
  grainHex = '#8A5630',
  vertical = true,
  repeatX = 1,
  repeatY = 1,
  seed = 303,
  size = 512,
} = {}) {
  const rand = mulberry32(seed);

  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const ctx = cCanvas.getContext('2d');

  const bCanvas = document.createElement('canvas');
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d');

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#b8b8b8'; // ~0.72 roughness
  rCtx.fillRect(0, 0, size, size);

  const drawGrain = (target, strokeStyle, alpha, lw, idx) => {
    const y = (idx / 128) * size;
    target.strokeStyle = strokeStyle;
    target.globalAlpha = alpha;
    target.lineWidth = lw;
    target.beginPath();
    target.moveTo(0, y);
    target.bezierCurveTo(
      size * 0.32,
      y + Math.sin(idx * 0.65) * 6,
      size * 0.68,
      y - Math.cos(idx * 0.45) * 6,
      size,
      y
    );
    target.stroke();
  };

  if (vertical) {
    [ctx, bCtx, rCtx].forEach((t) => {
      t.save();
      t.translate(size / 2, size / 2);
      t.rotate(Math.PI / 2);
      t.translate(-size / 2, -size / 2);
    });
  }

  for (let i = 0; i < 128; i++) {
    const lw = 0.8 + (i % 5) * 0.6;
    drawGrain(ctx, grainHex, 0.12 + (i % 4) * 0.045, lw, i);
    drawGrain(bCtx, i % 2 === 0 ? '#626262' : '#9c9c9c', 0.28, lw, i);
    drawGrain(rCtx, i % 2 === 0 ? '#a8a8a8' : '#c8c8c8', 0.3, lw, i);
  }

  // Subtle natural pores
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = grainHex;
  for (let k = 0; k < 240; k++) {
    ctx.fillRect(rand() * size, rand() * size, 24 + rand() * 58, 1.4);
  }

  if (vertical) {
    [ctx, bCtx, rCtx].forEach((t) => t.restore());
  }

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(repeatX, repeatY);

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(repeatX, repeatY);

  return { map, bumpMap, roughnessMap };
}

/* ── Studio Sunlit Back Wall Texture with Soft Diagonal Window Shadows ── */
export function createStudioWallTexture() {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Warm limewash gradient base
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#F5ECE1');
  bg.addColorStop(0.5, '#EFE3D4');
  bg.addColorStop(1, '#E6D4C0');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Organic cloudy mottle
  const rand = mulberry32(404);
  for (let i = 0; i < 160; i++) {
    const cx = rand() * w;
    const cy = rand() * h;
    const r = 40 + rand() * 140;
    const light = rand() > 0.45;
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
    g.addColorStop(0, light ? 'rgba(255, 250, 242, 0.22)' : 'rgba(182, 148, 118, 0.10)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  // Soft diagonal sunlit window shadow bands from upper-left
  ctx.save();
  ctx.filter = 'blur(18px)';
  ctx.fillStyle = 'rgba(164, 128, 98, 0.13)';
  const bands = [
    [0, -40, 240, 560],
    [195, -40, 310, 560],
  ];
  bands.forEach(([x, y, bw, bh]) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.48);
    ctx.fillRect(0, 0, bw * 0.25, bh);
    ctx.restore();
  });
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSoftShadowTexture(alpha = 0.36) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.48);
  g.addColorStop(0, `rgba(74, 48, 30, ${alpha})`);
  g.addColorStop(0.55, `rgba(74, 48, 30, ${alpha * 0.42})`);
  g.addColorStop(1, 'rgba(74, 48, 30, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSparkleSpriteTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size * 0.48);
  g.addColorStop(0, 'rgba(255, 248, 224, 1)');
  g.addColorStop(0.32, 'rgba(255, 224, 163, 0.85)');
  g.addColorStop(0.7, 'rgba(242, 189, 108, 0.25)');
  g.addColorStop(1, 'rgba(242, 189, 108, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createDustSpriteTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size * 0.48);
  g.addColorStop(0, 'rgba(244, 232, 214, 0.82)');
  g.addColorStop(0.55, 'rgba(232, 214, 190, 0.35)');
  g.addColorStop(1, 'rgba(232, 214, 190, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ════════════════════════════════════════════════════════════════
   HEXAGONAL BADGE TEXTURE GENERATORS (High-res 512x512)
   + Automatic seamless upgrade from /badges/<filename> if present
   ════════════════════════════════════════════════════════════════ */
function drawHexPath(ctx, cx, cy, r) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 3;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawLeetCodeBadgeCanvas(config) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Outer metallic bevel hex
  drawHexPath(ctx, cx, cy, 240);
  const outerGrad = ctx.createLinearGradient(60, 40, 450, 470);
  outerGrad.addColorStop(0, config.rimLight);
  outerGrad.addColorStop(0.5, config.rimMid);
  outerGrad.addColorStop(1, config.rimDark);
  ctx.fillStyle = outerGrad;
  ctx.fill();

  // Dark inner bevel lip
  drawHexPath(ctx, cx, cy, 216);
  ctx.fillStyle = config.innerBezel;
  ctx.fill();

  // Enamel inner face (clipped)
  ctx.save();
  drawHexPath(ctx, cx, cy, 200);
  ctx.clip();

  const faceGrad = ctx.createRadialGradient(cx - 40, cy - 60, 20, cx, cy, 240);
  faceGrad.addColorStop(0, config.faceTop);
  faceGrad.addColorStop(1, config.faceBottom);
  ctx.fillStyle = faceGrad;
  ctx.fillRect(0, 0, size, size);

  // Overlapping translucent metallic rings (LeetCode signature aesthetic)
  config.rings.forEach((ring) => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx + ring.dx, cy + ring.dy, ring.r, 0, Math.PI * 2);
    const rg = ctx.createRadialGradient(
      cx + ring.dx - ring.r * 0.25,
      cy + ring.dy - ring.r * 0.25,
      ring.r * 0.08,
      cx + ring.dx,
      cy + ring.dy,
      ring.r
    );
    rg.addColorStop(0, ring.inner);
    rg.addColorStop(0.75, ring.mid);
    rg.addColorStop(1, ring.outer);
    ctx.fillStyle = rg;
    ctx.globalAlpha = ring.alpha;
    ctx.fill();

    ctx.lineWidth = ring.strokeW || 7;
    ctx.strokeStyle = ring.stroke;
    ctx.globalAlpha = 0.88;
    ctx.stroke();
    ctx.restore();
  });

  // Crisp subtle diagonal glass highlight
  const sheen = ctx.createLinearGradient(70, 50, 380, 410);
  sheen.addColorStop(0, 'rgba(255,255,255,0.22)');
  sheen.addColorStop(0.35, 'rgba(255,255,255,0.04)');
  sheen.addColorStop(0.55, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, size, size);

  // Typography (number + year)
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = config.textShadow || 'rgba(0,0,0,0.45)';
  ctx.font = `800 ${config.numSize || 136}px Georgia, "Playfair Display", serif`;
  ctx.fillText(config.number, cx + 3, cy + (config.numOffsetY || -8) + 4);

  ctx.fillStyle = config.textColor || '#FFFFFF';
  ctx.fillText(config.number, cx, cy + (config.numOffsetY || -8));

  if (config.sub) {
    ctx.fillStyle = config.subColor || 'rgba(255,255,255,0.88)';
    ctx.font = '700 40px system-ui, -apple-system, sans-serif';
    ctx.fillText(config.sub, cx, cy + 78);
  }

  ctx.restore();

  // Thin crisp inner stroke highlight
  drawHexPath(ctx, cx, cy, 200);
  ctx.strokeStyle = 'rgba(255,255,255,0.24)';
  ctx.lineWidth = 4;
  ctx.stroke();

  return canvas;
}

function drawHackerRankBadgeCanvas() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Brushed antique-gold outer bevel hex
  drawHexPath(ctx, cx, cy, 240);
  const outer = ctx.createLinearGradient(50, 40, 460, 470);
  outer.addColorStop(0, '#F3D487');
  outer.addColorStop(0.38, '#C89B49');
  outer.addColorStop(0.75, '#8F6325');
  outer.addColorStop(1, '#DFB863');
  ctx.fillStyle = outer;
  ctx.fill();

  // Dark bronze inner bezel
  drawHexPath(ctx, cx, cy, 214);
  ctx.fillStyle = '#5B3E1C';
  ctx.fill();

  // Satin honey-amber face
  ctx.save();
  drawHexPath(ctx, cx, cy, 198);
  ctx.clip();

  const face = ctx.createRadialGradient(cx - 42, cy - 68, 22, cx, cy, 235);
  face.addColorStop(0, '#F7DF9C');
  face.addColorStop(0.55, '#DDA94F');
  face.addColorStop(1, '#A9732B');
  ctx.fillStyle = face;
  ctx.fillRect(0, 0, size, size);

  // Subtle horizontal brushed-gold lines
  ctx.strokeStyle = 'rgba(255, 242, 200, 0.14)';
  ctx.lineWidth = 1.5;
  for (let y = 30; y < size - 30; y += 6) {
    ctx.beginPath();
    ctx.moveTo(40, y);
    ctx.lineTo(size - 40, y);
    ctx.stroke();
  }

  // Raised isometric cube-over-hole emblem
  ctx.save();
  ctx.translate(cx, cy - 58);

  // Oval hole platform shadow
  ctx.beginPath();
  ctx.ellipse(0, 38, 66, 22, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#6B461B';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#3F270D';
  ctx.stroke();

  // Isometric cube faces
  // Top face
  ctx.beginPath();
  ctx.moveTo(0, -56);
  ctx.lineTo(42, -32);
  ctx.lineTo(0, -8);
  ctx.lineTo(-42, -32);
  ctx.closePath();
  ctx.fillStyle = '#734B1D';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#F5DA92';
  ctx.stroke();

  // Left face
  ctx.beginPath();
  ctx.moveTo(-42, -32);
  ctx.lineTo(0, -8);
  ctx.lineTo(0, 34);
  ctx.lineTo(-42, 10);
  ctx.closePath();
  ctx.fillStyle = '#4E3112';
  ctx.fill();
  ctx.stroke();

  // Right face
  ctx.beginPath();
  ctx.moveTo(42, -32);
  ctx.lineTo(0, -8);
  ctx.lineTo(0, 34);
  ctx.lineTo(42, 10);
  ctx.closePath();
  ctx.fillStyle = '#36200A';
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Crisp engraved "Problem Solving" label
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 38px Georgia, "Playfair Display", serif';
  ctx.fillStyle = 'rgba(255, 240, 194, 0.55)';
  ctx.fillText('Problem Solving', cx + 1, cy + 44);
  ctx.fillStyle = '#2E1E16';
  ctx.fillText('Problem Solving', cx, cy + 42);

  // 5 horizontal engraved bronze/gold stars
  const drawStar = (sx, sy, outerR, innerR) => {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 === 0 ? outerR : innerR;
      const x = sx + Math.cos(a) * r;
      const y = sy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  };

  for (let i = 0; i < 5; i++) {
    const sx = cx + (i - 2) * 44;
    const sy = cy + 98;
    drawStar(sx, sy + 2, 17, 7.5);
    ctx.fillStyle = 'rgba(255, 232, 168, 0.6)';
    ctx.fill();
    drawStar(sx, sy, 16, 7);
    ctx.fillStyle = '#3E260D';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#7C5422';
    ctx.stroke();
  }

  ctx.restore();

  drawHexPath(ctx, cx, cy, 198);
  ctx.strokeStyle = 'rgba(255, 242, 200, 0.48)';
  ctx.lineWidth = 4;
  ctx.stroke();

  return canvas;
}

export const BADGE_DEFS = [
  // Top shelf L -> R
  {
    id: 'lc-365',
    label: '365 Days',
    file: '/badges/365-days.png',
    isHackerRank: false,
    rimColor: 0x3b342d,
    drawConfig: {
      number: '365',
      sub: 'DAYS',
      rimLight: '#8E7953',
      rimMid: '#4A3F32',
      rimDark: '#231E19',
      innerBezel: '#1E1A16',
      faceTop: '#3C332B',
      faceBottom: '#191512',
      textColor: '#FFF3CE',
      subColor: '#F3D278',
      rings: [
        { dx: -52, dy: 28, r: 86, inner: '#FCE282', mid: '#DDA334', outer: '#8C5B12', stroke: '#FFE799', alpha: 0.78 },
        { dx: 54, dy: 16, r: 78, inner: '#F7CF5E', mid: '#C88D24', outer: '#6E450A', stroke: '#FBE082', alpha: 0.8 },
        { dx: 0, dy: -46, r: 72, inner: '#FFEBA1', mid: '#E3B042', outer: '#8A5B14', stroke: '#FFF0BA', alpha: 0.42 },
      ],
    },
  },
  {
    id: 'lc-200-2026',
    label: '200 Days 2026',
    file: '/badges/200-days-2026.png',
    isHackerRank: false,
    rimColor: 0xb9b4ae,
    drawConfig: {
      number: '200',
      sub: '2026',
      rimLight: '#F1EEE9',
      rimMid: '#AFA8A0',
      rimDark: '#5B5550',
      innerBezel: '#2E2832',
      faceTop: '#4A3C58',
      faceBottom: '#231B2B',
      textColor: '#FFFFFF',
      subColor: '#E3CFF8',
      rings: [
        { dx: -54, dy: 24, r: 84, inner: '#D5B2FA', mid: '#8F58D1', outer: '#4A2478', stroke: '#E9D4FF', alpha: 0.75 },
        { dx: 56, dy: 12, r: 80, inner: '#B88BF2', mid: '#7138B8', outer: '#3D1966', stroke: '#D7B9FC', alpha: 0.78 },
        { dx: 6, dy: -44, r: 70, inner: '#E9D7FE', mid: '#9B6EE0', outer: '#4D2B80', stroke: '#F1E3FF', alpha: 0.4 },
      ],
    },
  },
  {
    id: 'lc-100-2026',
    label: '100 Days 2026',
    file: '/badges/100-days-2026.png',
    isHackerRank: false,
    rimColor: 0xb5bac2,
    drawConfig: {
      number: '100',
      sub: '2026',
      rimLight: '#EEF2F6',
      rimMid: '#A6AFBA',
      rimDark: '#535A64',
      innerBezel: '#1D293D',
      faceTop: '#2E4775',
      faceBottom: '#15223D',
      textColor: '#FFFFFF',
      subColor: '#CFE2FF',
      rings: [
        { dx: -50, dy: 24, r: 82, inner: '#8AB8FF', mid: '#316CE0', outer: '#14337A', stroke: '#B6D3FF', alpha: 0.8 },
        { dx: 52, dy: 12, r: 82, inner: '#6CA2FA', mid: '#2556C9', outer: '#0F2A6B', stroke: '#A6C8FF', alpha: 0.8 },
        { dx: 0, dy: -42, r: 68, inner: '#B5D2FF', mid: '#3D78EB', outer: '#1A408E', stroke: '#CEE2FF', alpha: 0.36 },
      ],
    },
  },
  // Bottom shelf L -> R
  {
    id: 'lc-50-2026',
    label: '50 Days 2026',
    file: '/badges/50-days-2026.png',
    isHackerRank: false,
    rimColor: 0xb5bab6,
    drawConfig: {
      number: '50',
      sub: '2026',
      numSize: 156,
      rimLight: '#F0F3F0',
      rimMid: '#A9B2AB',
      rimDark: '#555E57',
      innerBezel: '#1F2C24',
      faceTop: '#314D3D',
      faceBottom: '#192920',
      textColor: '#FFFFFF',
      subColor: '#CBEFD7',
      rings: [
        { dx: -48, dy: 28, r: 82, inner: '#8AE3A8', mid: '#3CA663', outer: '#195E33', stroke: '#B6F2C9', alpha: 0.78 },
        { dx: 50, dy: 16, r: 80, inner: '#6ED491', mid: '#2E8E52', outer: '#144D29', stroke: '#A4ECC0', alpha: 0.78 },
      ],
    },
  },
  {
    id: 'lc-100-2025',
    label: '100 Days 2025',
    file: '/badges/100-days-2025.png',
    isHackerRank: false,
    rimColor: 0xb8bec2,
    drawConfig: {
      number: '100',
      sub: '2025',
      rimLight: '#F0F4F7',
      rimMid: '#A9B3BC',
      rimDark: '#57616B',
      innerBezel: '#1E2B36',
      faceTop: '#2E4C63',
      faceBottom: '#172836',
      textColor: '#FFFFFF',
      subColor: '#D0EDFF',
      rings: [
        { dx: -52, dy: 28, r: 82, inner: '#9FD9FA', mid: '#48A2DB', outer: '#1C5A82', stroke: '#C8ECFF', alpha: 0.78 },
        { dx: 50, dy: 14, r: 80, inner: '#82CAF5', mid: '#368CC7', outer: '#174C70', stroke: '#B8E4FF', alpha: 0.78 },
      ],
    },
  },
  {
    id: 'hackerrank-ps',
    label: 'Problem Solving 5-Star',
    file: '/badges/hackerrank-problem-solving.png',
    isHackerRank: true,
    rimColor: 0xc29342,
  },
];

export function createBadgeTexture(badgeDef) {
  const canvas = badgeDef.isHackerRank
    ? drawHackerRankBadgeCanvas()
    : drawLeetCodeBadgeCanvas(badgeDef.drawConfig);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  // Seamless upgrade from /badges/<file> using off-main-thread img.decode() (zero stutter!)
  if (typeof Image !== 'undefined' && badgeDef.file) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => {
      const commit = () => {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const scale = Math.min(canvas.width / img.width, canvas.height / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, (canvas.width - dw) / 2, (canvas.height - dh) / 2, dw, dh);
        tex.needsUpdate = true;
      };
      if (typeof img.decode === 'function') {
        img.decode().then(commit).catch(commit);
      } else {
        commit();
      }
    };
    img.onerror = () => {
      // Keep crisp high-resolution procedural badge texture silently
    };
    img.src = badgeDef.file;
  }

  return tex;
}

/* ════════════════════════════════════════════════════════════════
   DYNAMIC INSCRIPTION CANVAS PAINTERS
   ════════════════════════════════════════════════════════════════ */

export function createWallStatsPainter() {
  const w = 512;
  const h = 640;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const drawRow = (y, valueStr, labelStr, revealProgress) => {
    if (revealProgress <= 0.001) return;
    const p = Math.min(1, Math.max(0, revealProgress));
    const clipX = 48 + p * (w - 86);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, y - 82, clipX, 168);
    ctx.clip();

    // Subtle carved recessed drop shadow
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = '700 88px Georgia, "Playfair Display", serif';
    ctx.fillStyle = 'rgba(72, 34, 18, 0.28)';
    ctx.fillText(valueStr, 54, y + 4);
    ctx.fillStyle = '#FCF3E6';
    ctx.fillText(valueStr, 52, y);

    ctx.font = '600 28px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = 'rgba(72, 34, 18, 0.24)';
    ctx.fillText(labelStr, 56, y + 42);
    ctx.fillStyle = 'rgba(252, 240, 224, 0.92)';
    ctx.fillText(labelStr, 54, y + 40);
    ctx.restore();

    // Faint warm chalk glint riding the leading edge while inscribing
    if (p > 0.04 && p < 0.98) {
      const grad = ctx.createLinearGradient(clipX - 24, 0, clipX + 12, 0);
      grad.addColorStop(0, 'rgba(255, 232, 188, 0)');
      grad.addColorStop(0.6, 'rgba(255, 238, 204, 0.72)');
      grad.addColorStop(1, 'rgba(255, 238, 204, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(clipX - 24, y - 66, 36, 120);
    }
  };

  let lastKey = '';
  const update = (rows) => {
    const key = rows.map((r) => `${r.val}|${r.label}|${r.p.toFixed(3)}`).join(';');
    if (key === lastKey) return;
    lastKey = key;

    ctx.clearRect(0, 0, w, h);
    drawRow(156, rows[0].val, rows[0].label, rows[0].p);
    drawRow(344, rows[1].val, rows[1].label, rows[1].p);
    drawRow(526, rows[2].val, rows[2].label, rows[2].p);
    tex.needsUpdate = true;
  };

  // Start completely blank
  update([
    { val: '0', label: 'Questions', p: 0 },
    { val: '0', label: 'Active Days', p: 0 },
    { val: '0', label: 'Contests (LC 0 · CF 0)', p: 0 },
  ]);

  return { texture: tex, update };
}

export function createPlaqueTextPainter() {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  let lastKey = '';
  const update = (ratingNum, numReveal, subReveal) => {
    const key = `${ratingNum}|${numReveal.toFixed(3)}|${subReveal.toFixed(3)}`;
    if (key === lastKey) return;
    lastKey = key;

    ctx.clearRect(0, 0, w, h);

    if (numReveal > 0.001) {
      const p = Math.min(1, Math.max(0, numReveal));
      const clipX = 56 + p * (w - 112);

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, clipX, 178);
      ctx.clip();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 124px Georgia, "Playfair Display", serif';
      ctx.fillStyle = 'rgba(255, 250, 240, 0.72)';
      ctx.fillText(String(ratingNum), w / 2 + 2, 108 + 2);
      ctx.fillStyle = '#2E1E16';
      ctx.fillText(String(ratingNum), w / 2, 108);
      ctx.restore();

      if (p > 0.05 && p < 0.97) {
        const g = ctx.createLinearGradient(clipX - 18, 0, clipX + 10, 0);
        g.addColorStop(0, 'rgba(202, 118, 72, 0)');
        g.addColorStop(0.6, 'rgba(218, 152, 92, 0.45)');
        g.addColorStop(1, 'rgba(202, 118, 72, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(clipX - 18, 46, 28, 112);
      }
    }

    if (subReveal > 0.001) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, Math.max(0, subReveal));
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '600 24px system-ui, -apple-system, sans-serif';
      ctx.fillStyle = '#5A4336';
      ctx.fillText('Live · Max 1660 · Rank 9253', w / 2, 192);
      ctx.restore();
    }

    tex.needsUpdate = true;
  };

  update(0, 0, 0);
  return { texture: tex, update };
}

export function createDonutLabelPainter({ subtitle = '', segments = [], header = '' }) {
  const w = 768;
  const h = 768;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const drawRoundedPill = (cx, cy, pw, ph) => {
    const x = cx - pw / 2;
    const y = cy - ph / 2;
    const r = ph / 2;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + pw - r, y);
    ctx.arc(x + pw - r, y + r, r, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(x + r, y + ph);
    ctx.arc(x + r, y + r, r, Math.PI / 2, (Math.PI * 3) / 2);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 251, 245, 0.94)';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(138, 92, 60, 0.22)';
    ctx.stroke();
  };

  let lastKey = '';
  const update = (countVal, countOpacity, subOpacity) => {
    const key = `${countVal}|${countOpacity.toFixed(3)}|${subOpacity.toFixed(3)}`;
    if (key === lastKey) return;
    lastKey = key;

    ctx.clearRect(0, 0, w, h);

    // Center counter inside the hollow ring
    if (countOpacity > 0.005) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, Math.max(0, countOpacity));
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 124px Georgia, "Playfair Display", serif';
      ctx.fillStyle = '#1E120C';
      ctx.fillText(String(countVal), w / 2, 398);
      ctx.restore();
    }

    // Subtitle cleanly LOWER inside the ring + high-contrast pill caption ABOVE the ring
    if (subOpacity > 0.005) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, Math.max(0, subOpacity));
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Spaced clearly below the big number
      ctx.font = '800 42px system-ui, -apple-system, sans-serif';
      ctx.fillStyle = '#4A3427';
      ctx.fillText(subtitle, w / 2, 498);

      // High-contrast, larger color-coded legend pill above the ring
      if (header) {
        ctx.font = '800 42px system-ui, -apple-system, sans-serif';
        ctx.fillStyle = '#1E120C';
        ctx.fillText(header, w / 2, 36);
      }

      const items = segments.map((s) => `${s.label} ${s.value}`);
      ctx.font = '800 37px system-ui, -apple-system, sans-serif';
      const dotR = 11;
      const dotGap = 10;
      const itemGap = 24;
      const widths = items.map((txt) => dotR * 2 + dotGap + ctx.measureText(txt).width);
      const totalW = widths.reduce((a, b) => a + b, 0) + itemGap * (items.length - 1);
      const pillY = header ? 106 : 94;
      drawRoundedPill(w / 2, pillY, Math.min(w - 14, totalW + 46), 72);

      let cursorX = w / 2 - totalW / 2;
      ctx.textAlign = 'left';
      segments.forEach((s, idx) => {
        ctx.beginPath();
        ctx.arc(cursorX + dotR, pillY, dotR, 0, Math.PI * 2);
        ctx.fillStyle = s.hex;
        ctx.fill();
        cursorX += dotR * 2 + dotGap;

        ctx.fillStyle = '#1E120C';
        ctx.fillText(items[idx], cursorX, pillY + 2);
        cursorX += ctx.measureText(items[idx]).width + itemGap;
      });

      ctx.restore();
    }

    tex.needsUpdate = true;
  };

  update(0, 0, 0);
  return { texture: tex, update };
}

export function createTopicLabelPainter(title) {
  const w = 256;
  const h = 148;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  let lastKey = '';
  const update = (countVal, opacity) => {
    const key = `${countVal}|${opacity.toFixed(3)}`;
    if (key === lastKey) return;
    lastKey = key;

    ctx.clearRect(0, 0, w, h);
    if (opacity <= 0.005) {
      tex.needsUpdate = true;
      return;
    }

    ctx.save();
    ctx.globalAlpha = Math.min(1, Math.max(0, opacity));
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 44px Georgia, "Playfair Display", serif';
    ctx.fillStyle = '#2E1E16';
    ctx.fillText(title, w / 2, 48);

    ctx.font = '700 48px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#4B3427';
    ctx.fillText(String(countVal), w / 2, 106);
    ctx.restore();

    tex.needsUpdate = true;
  };

  update(0, 0);
  return { texture: tex, update };
}
