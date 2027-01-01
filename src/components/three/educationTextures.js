import * as THREE from 'three';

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

/* ── Mottled Plaster / Terracotta / Linen Tactile Canvas Textures ── */
export function createTactileSurfaceTextures({
  baseRgb = [244, 236, 226],
  mottle = 10,
  grain = 6,
  repeat = 2,
  seed = 101,
  baseRoughness = 0.88,
  size = 512,
} = {}) {
  const rand = mulberry32(seed);
  const cCanvas = document.createElement('canvas');
  cCanvas.width = cCanvas.height = size;
  const cCtx = cCanvas.getContext('2d');

  const bCanvas = document.createElement('canvas');
  bCanvas.width = bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d');

  const rCanvas = document.createElement('canvas');
  rCanvas.width = rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d');

  cCtx.fillStyle = `rgb(${baseRgb[0]}, ${baseRgb[1]}, ${baseRgb[2]})`;
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  const rVal = Math.round(baseRoughness * 255);
  rCtx.fillStyle = `rgb(${rVal}, ${rVal}, ${rVal})`;
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 160; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const rad = 20 + rand() * 72;
    const d = (rand() - 0.5) * mottle * 1.5;
    const rr = Math.min(255, Math.max(0, Math.round(baseRgb[0] + d)));
    const gg = Math.min(255, Math.max(0, Math.round(baseRgb[1] + d * 0.92)));
    const bb = Math.min(255, Math.max(0, Math.round(baseRgb[2] + d * 0.84)));

    const g = cCtx.createRadialGradient(cx, cy, 2, cx, cy, rad);
    g.addColorStop(0, `rgba(${rr}, ${gg}, ${bb}, 0.28)`);
    g.addColorStop(1, `rgba(${rr}, ${gg}, ${bb}, 0)`);
    cCtx.fillStyle = g;
    cCtx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);

    const bShade = Math.min(255, Math.max(0, Math.round(128 + d * 3)));
    const bg = bCtx.createRadialGradient(cx, cy, 2, cx, cy, rad);
    bg.addColorStop(0, `rgba(${bShade}, ${bShade}, ${bShade}, 0.24)`);
    bg.addColorStop(1, 'rgba(128,128,128,0)');
    bCtx.fillStyle = bg;
    bCtx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
  }

  const cImg = cCtx.getImageData(0, 0, size, size);
  const bImg = bCtx.getImageData(0, 0, size, size);
  const rImg = rCtx.getImageData(0, 0, size, size);
  for (let i = 0; i < cImg.data.length; i += 4) {
    const n = (rand() - 0.5) * grain;
    cImg.data[i] = Math.min(255, Math.max(0, cImg.data[i] + n));
    cImg.data[i + 1] = Math.min(255, Math.max(0, cImg.data[i + 1] + n));
    cImg.data[i + 2] = Math.min(255, Math.max(0, cImg.data[i + 2] + n));
    const bv = Math.min(255, Math.max(0, bImg.data[i] + n * 2.8));
    bImg.data[i] = bImg.data[i + 1] = bImg.data[i + 2] = bv;
    const rv = Math.min(255, Math.max(120, rImg.data[i] + n * 1.6));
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

/* ── Book Page-Block Horizontal Striations Texture ── */
export function createBookPagesTexture() {
  const w = 256;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#F3EAD9';
  ctx.fillRect(0, 0, w, h);

  const rand = mulberry32(419);
  for (let y = 0; y < h; y += 3) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(155, 130, 102, 0.22)' : 'rgba(255, 250, 240, 0.35)';
    ctx.fillRect(0, y, w, 1.4);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ── Rich Antique-Champagne Brass Snitch Textures (#B88E46 + #5C4018 grooves) ── */
export function createChampagneSnitchTextures(size = 512) {
  const rand = mulberry32(909);
  const cCanvas = document.createElement('canvas');
  cCanvas.width = cCanvas.height = size;
  const cCtx = cCanvas.getContext('2d');

  const bCanvas = document.createElement('canvas');
  bCanvas.width = bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d');

  const rCanvas = document.createElement('canvas');
  rCanvas.width = rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d');

  cCtx.fillStyle = '#BD965A';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#929292';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#474747'; // ~0.28 roughness
  rCtx.fillRect(0, 0, size, size);

  // Fine brushed radial / lathe grain
  for (let i = 0; i < 400; i++) {
    const y = rand() * size;
    const bright = rand() > 0.48;
    cCtx.fillStyle = bright
      ? `rgba(223, 190, 124, ${0.08 + rand() * 0.12})`
      : `rgba(138, 101, 57, ${0.08 + rand() * 0.12})`;
    cCtx.fillRect(0, y, size, 1.2);
    bCtx.fillStyle = bright ? 'rgba(168,168,168,0.2)' : 'rgba(112,112,112,0.2)';
    bCtx.fillRect(0, y, size, 1.2);
  }

  // Darker engraved seam grooves (#6E4B24 / #8A6539)
  const drawSeam = (pts, lw) => {
    const strokeOn = (ctx, col, w) => {
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i += 3) {
        ctx.bezierCurveTo(
          pts[i][0], pts[i][1],
          pts[i + 1][0], pts[i + 1][1],
          pts[i + 2][0], pts[i + 2][1]
        );
      }
      ctx.stroke();
      ctx.restore();
    };
    strokeOn(cCtx, 'rgba(223, 190, 124, 0.38)', lw + 3.5);
    strokeOn(cCtx, 'rgba(110, 75, 36, 0.94)', lw);
    strokeOn(bCtx, '#282828', lw + 1.5);
    strokeOn(rCtx, '#989898', lw + 1.5);
  };

  const eq = [[0, size * 0.5]];
  for (let i = 0; i < 4; i++) {
    const x0 = (i / 4) * size;
    const x1 = ((i + 1) / 4) * size;
    const mid = (x0 + x1) / 2;
    const amp = (i % 2 === 0 ? -1 : 1) * size * 0.1;
    eq.push([mid - 16, size * 0.5 + amp], [mid + 16, size * 0.5 + amp], [x1, size * 0.5]);
  }
  drawSeam(eq, 6);
  drawSeam(
    [
      [0, size * 0.25],
      [size * 0.24, size * 0.4],
      [size * 0.38, size * 0.18],
      [size * 0.5, size * 0.36],
      [size * 0.66, size * 0.54],
      [size * 0.8, size * 0.2],
      [size, size * 0.25],
    ],
    4.2
  );
  drawSeam(
    [
      [0, size * 0.75],
      [size * 0.24, size * 0.6],
      [size * 0.38, size * 0.82],
      [size * 0.5, size * 0.64],
      [size * 0.66, size * 0.46],
      [size * 0.8, size * 0.8],
      [size, size * 0.75],
    ],
    4.2
  );

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap, roughnessMap };
}

/* ── Satin Antique Brass Feather Filigree Texture (#C9A45C) ── */
export function createBrightFeatherTextures(size = 512) {
  const cCanvas = document.createElement('canvas');
  cCanvas.width = cCanvas.height = size;
  const cCtx = cCanvas.getContext('2d');

  const bCanvas = document.createElement('canvas');
  bCanvas.width = bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d');

  const g = cCtx.createLinearGradient(0, 0, size, size);
  g.addColorStop(0, '#D4B179');
  g.addColorStop(0.5, '#C49A62');
  g.addColorStop(1, '#8A6539');
  cCtx.fillStyle = g;
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#888888';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 46; i++) {
    const y = (i / 46) * size;
    cCtx.strokeStyle = i % 2 === 0 ? 'rgba(110, 75, 36, 0.42)' : 'rgba(232, 204, 148, 0.28)';
    cCtx.lineWidth = 2;
    cCtx.beginPath();
    cCtx.moveTo(0, y);
    cCtx.quadraticCurveTo(size * 0.45, y - 18, size, y - 40);
    cCtx.stroke();

    bCtx.strokeStyle = i % 2 === 0 ? '#484848' : '#BCBCBC';
    bCtx.lineWidth = 2.2;
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.quadraticCurveTo(size * 0.45, y - 18, size, y - 40);
    bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

/* ── 4-Point Star Radial Alpha Sprite for Snitch Golden Sparkle Trail ── */
export function createFourPointStarTexture(size = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  // Soft warm core glow
  const glow = ctx.createRadialGradient(cx, cy, 1, cx, cy, size * 0.42);
  glow.addColorStop(0, 'rgba(255, 255, 255, 1)');
  glow.addColorStop(0.24, 'rgba(255, 246, 214, 0.72)');
  glow.addColorStop(0.6, 'rgba(240, 198, 107, 0.16)');
  glow.addColorStop(1, 'rgba(240, 198, 107, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  // Crisp 4-point star flare
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = 'rgba(255, 252, 236, 0.94)';
  ctx.beginPath();
  const rOut = size * 0.46;
  const rIn = size * 0.065;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? rOut : rIn;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ── Engraved Antique-Brass Nameplate Decal ("2025–2029") ── */
export function createBrassPlateTexture(text = '2025–2029') {
  const w = 512;
  const h = 160;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#D4B07A');
  g.addColorStop(0.5, '#C5A06A');
  g.addColorStop(1, '#A57E48');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Subtle horizontal brushed lines
  ctx.strokeStyle = 'rgba(255, 245, 210, 0.18)';
  ctx.lineWidth = 1.5;
  for (let y = 8; y < h; y += 5) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 66px Georgia, "Playfair Display", serif';
  ctx.fillStyle = 'rgba(255, 244, 214, 0.45)';
  ctx.fillText(text, w / 2 + 1, h / 2 + 3);
  ctx.fillStyle = '#3B2814';
  ctx.fillText(text, w / 2, h / 2 + 1);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/* ── High-DPI Transparent Year Labels Decal ("Yr 1" .. "Yr 4") ── */
export function createYearLabelsTexture(years = ['Yr 1', 'Yr 2', 'Yr 3', 'Yr 4'], activeIdx = 1) {
  const w = 256;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const paint = () => {
    ctx.clearRect(0, 0, w, h);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    years.forEach((yr, idx) => {
      const y = 64 + idx * 128;
      const isAct = idx === activeIdx;
      ctx.font = `${isAct ? '700' : '600'} 44px system-ui, -apple-system, sans-serif`;
      ctx.fillStyle = isAct ? '#FFFDF8' : 'rgba(255, 244, 232, 0.85)';
      ctx.fillText(yr, 28, y);
    });
  };
  paint();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      paint();
      tex.needsUpdate = true;
    });
  }
  return tex;
}

/* ── Razor-Sharp 2048x1024 Credential Board Typography Texture (Single-Line Rows!) ── */
export function createCredentialBoardTexture({
  title = 'Bachelor of Technology in Computer Science',
  institution = 'Pranveer Singh Institute of Technology, Kanpur, Uttar Pradesh',
  rows = [],
}) {
  const w = 2048;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const paint = () => {
    ctx.clearRect(0, 0, w, h);

    // Matte ivory background matching exact reference #F1E8DF
    ctx.fillStyle = '#F1E8DF';
    ctx.fillRect(0, 0, w, h);

    const padL = 96;
    const maxTextW = 1860;

    // Title — single crisp line
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#2D211A';
    ctx.font = '700 66px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.fillText(title, padL, 162, maxTextW);

    // Subtitle — single crisp line
    ctx.fillStyle = '#C4704D';
    ctx.font = '500 40px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.fillText(institution, padL, 224, maxTextW);

    // Hairline divider rows ending gracefully before the arch niche cutout
    const startY = 312;
    const rowStep = 132;
    rows.forEach((row, idx) => {
      const topY = startY + idx * rowStep;

      // Top hairline rule
      ctx.strokeStyle = 'rgba(182, 160, 134, 0.42)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(padL, topY);
      ctx.lineTo(w - 64, topY);
      ctx.stroke();

      const midY = topY + rowStep * 0.56;
      ctx.fillStyle = '#B57252';
      ctx.font = '700 28px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.fillText(row.label, padL, midY);

      ctx.fillStyle = '#2D211A';
      ctx.font = '500 38px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.fillText(row.value, padL + 330, midY, maxTextW - 330);
    });

    // Bottom hairline rule
    const endY = startY + rows.length * rowStep;
    ctx.strokeStyle = 'rgba(182, 160, 134, 0.42)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(padL, endY);
    ctx.lineTo(w - 64, endY);
    ctx.stroke();
  };

  paint();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      paint();
      tex.needsUpdate = true;
    });
  }
  return tex;
}
