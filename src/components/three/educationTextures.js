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

/* ── Venetian Limewash Plaster Wall with Sunlit Diagonal Window Shafts ── */
export function createVenetianPlasterWallTexture(width = 1536, height = 864) {
  const rand = mulberry32(731);
  const cCanvas = document.createElement('canvas');
  cCanvas.width = width;
  cCanvas.height = height;
  const cCtx = cCanvas.getContext('2d');

  const bCanvas = document.createElement('canvas');
  bCanvas.width = width;
  bCanvas.height = height;
  const bCtx = bCanvas.getContext('2d');

  // Base horizontal sunlit-left (#D4C7B6) → center (#BEAC98) → right stone (#968066)
  // Calibrated under ACESFilmicToneMapping + DirectionalLight to render exact ref hexes:
  // left sun #F3ECE0, mid top #D0C0AE, right upper #BBAA91, right mid #B49E84, right lower #AE987B
  const baseGrad = cCtx.createLinearGradient(0, 0, width, height * 0.88);
  baseGrad.addColorStop(0.0, '#D4C7B6');
  baseGrad.addColorStop(0.24, '#CBBBA8');
  baseGrad.addColorStop(0.50, '#BEAC98');
  baseGrad.addColorStop(0.76, '#A8937B');
  baseGrad.addColorStop(1.0, '#968066');
  cCtx.fillStyle = baseGrad;
  cCtx.fillRect(0, 0, width, height);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, width, height);

  // Subtle organic Venetian limewash trowel clouds (silky stone depth matching reference)
  for (let i = 0; i < 360; i++) {
    const cx = rand() * width;
    const cy = rand() * height;
    const rx = 42 + rand() * 155;
    const ry = 24 + rand() * 96;
    const rot = rand() * Math.PI;
    const light = rand() > 0.50;
    const alpha = 0.045 + rand() * 0.068;
    cCtx.save();
    cCtx.translate(cx, cy);
    cCtx.rotate(rot);
    cCtx.scale(rx, ry);
    const g = cCtx.createRadialGradient(0, 0, 0.05, 0, 0, 1);
    if (light) {
      g.addColorStop(0, `rgba(242, 233, 219, ${alpha})`);
      g.addColorStop(1, 'rgba(242, 233, 219, 0)');
    } else {
      g.addColorStop(0, `rgba(128, 106, 82, ${alpha})`);
      g.addColorStop(1, 'rgba(128, 106, 82, 0)');
    }
    cCtx.fillStyle = g;
    cCtx.beginPath();
    cCtx.arc(0, 0, 1, 0, Math.PI * 2);
    cCtx.fill();
    cCtx.restore();

    bCtx.save();
    bCtx.translate(cx, cy);
    bCtx.rotate(rot);
    bCtx.scale(rx * 0.7, ry * 0.7);
    const bv = light ? 148 : 108;
    const bg = bCtx.createRadialGradient(0, 0, 0.05, 0, 0, 1);
    bg.addColorStop(0, `rgba(${bv},${bv},${bv},0.16)`);
    bg.addColorStop(1, 'rgba(128,128,128,0)');
    bCtx.fillStyle = bg;
    bCtx.beginPath();
    bCtx.arc(0, 0, 1, 0, Math.PI * 2);
    bCtx.fill();
    bCtx.restore();
  }

  // Diagonal warm sunlit window wash sweeping across left third (#F3ECE0)
  cCtx.save();
  const sunPoly = (pts, color, blurPx) => {
    cCtx.save();
    cCtx.filter = `blur(${blurPx}px)`;
    cCtx.fillStyle = color;
    cCtx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? cCtx.moveTo(x * width, y * height) : cCtx.lineTo(x * width, y * height)));
    cCtx.closePath();
    cCtx.fill();
    cCtx.restore();
  };

  // Broad luminous sunlit wash on left wall
  sunPoly(
    [
      [0.02, 0.0],
      [0.24, 0.0],
      [0.54, 0.56],
      [0.50, 0.92],
      [0.08, 0.92],
      [0.03, 0.36],
    ],
    'rgba(255, 250, 242, 0.72)',
    22
  );
  // Crisp bright window pane beams
  sunPoly(
    [
      [0.08, 0.0],
      [0.20, 0.0],
      [0.37, 0.34],
      [0.19, 0.42],
    ],
    'rgba(255, 252, 246, 0.72)',
    11
  );
  sunPoly(
    [
      [0.06, 0.24],
      [0.23, 0.42],
      [0.44, 0.85],
      [0.14, 0.88],
    ],
    'rgba(255, 249, 240, 0.62)',
    14
  );

  // Soft diagonal window mullion shadow stripes cutting across the sunlit wash
  sunPoly(
    [
      [0.04, 0.14],
      [0.32, 0.40],
      [0.30, 0.45],
      [0.03, 0.20],
    ],
    'rgba(164, 146, 126, 0.34)',
    8
  );
  sunPoly(
    [
      [0.06, 0.39],
      [0.26, 0.57],
      [0.24, 0.61],
      [0.05, 0.43],
    ],
    'rgba(164, 146, 126, 0.30)',
    8
  );
  // Subtle ambient corner shade at far left edge (#D2C2B2)
  const leftEdge = cCtx.createLinearGradient(0, 0, width * 0.14, 0);
  leftEdge.addColorStop(0, 'rgba(138, 118, 96, 0.34)');
  leftEdge.addColorStop(1, 'rgba(138, 118, 96, 0)');
  cCtx.fillStyle = leftEdge;
  cCtx.fillRect(0, 0, width * 0.16, height);

  // Warm ambient stone shadow falloff across right wall (#BBAA91 → #B49E84 → #AE987B)
  const rightShade = cCtx.createRadialGradient(
    width * 0.96, height * 0.72, width * 0.05,
    width * 0.90, height * 0.65, width * 0.48
  );
  rightShade.addColorStop(0, 'rgba(116, 94, 70, 0.38)');
  rightShade.addColorStop(0.55, 'rgba(116, 94, 70, 0.14)');
  rightShade.addColorStop(1, 'rgba(116, 94, 70, 0)');
  cCtx.fillStyle = rightShade;
  cCtx.fillRect(0, 0, width, height);
  cCtx.restore();

  // Delicate fine plaster mineral grain
  const img = cCtx.getImageData(0, 0, width, height);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (rand() - 0.5) * 4.0;
    img.data[i] = Math.min(255, Math.max(0, img.data[i] + n));
    img.data[i + 1] = Math.min(255, Math.max(0, img.data[i + 1] + n));
    img.data[i + 2] = Math.min(255, Math.max(0, img.data[i + 2] + n));
  }
  cCtx.putImageData(img, 0, 0);

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.anisotropy = 2;

  return { map, bumpMap };
}

/* ── Honed Warm Travertine Tile Floor Texture (with Subtle Grout Seams) ── */
export function createTravertineTileFloorTexture(size = 1024) {
  const rand = mulberry32(842);
  const cCanvas = document.createElement('canvas');
  cCanvas.width = cCanvas.height = size;
  const cCtx = cCanvas.getContext('2d');

  const bCanvas = document.createElement('canvas');
  bCanvas.width = bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d');

  cCtx.fillStyle = '#F2E7D4';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#888888';
  bCtx.fillRect(0, 0, size, size);

  const cols = 4;
  const rows = 4;
  const tw = size / cols;
  const th = size / rows;

  // Individual tile subtle tonal variation + warm honed travertine veining
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const shift = (rand() - 0.5) * 11;
      const rr = Math.min(255, Math.max(0, Math.round(244 + shift)));
      const gg = Math.min(255, Math.max(0, Math.round(231 + shift * 0.92)));
      const bb = Math.min(255, Math.max(0, Math.round(211 + shift * 0.85)));
      cCtx.fillStyle = `rgb(${rr},${gg},${bb})`;
      cCtx.fillRect(c * tw, r * th, tw, th);

      for (let i = 0; i < 18; i++) {
        const vx = c * tw + rand() * tw;
        const vy = r * th + rand() * th;
        const rad = 18 + rand() * 58;
        const d = (rand() - 0.5) * 14;
        const g = cCtx.createRadialGradient(vx, vy, 2, vx, vy, rad);
        g.addColorStop(0, `rgba(${Math.round(rr + d)},${Math.round(gg + d * 0.9)},${Math.round(bb + d * 0.8)},0.22)`);
        g.addColorStop(1, 'rgba(242,231,212,0)');
        cCtx.fillStyle = g;
        cCtx.fillRect(c * tw, r * th, tw, th);
      }
    }
  }

  // Delicate honed grout seams
  cCtx.strokeStyle = 'rgba(176, 152, 122, 0.28)';
  cCtx.lineWidth = 2;
  bCtx.strokeStyle = '#585858';
  bCtx.lineWidth = 4;
  for (let i = 0; i <= cols; i++) {
    cCtx.beginPath();
    cCtx.moveTo(i * tw, 0);
    cCtx.lineTo(i * tw, size);
    cCtx.stroke();
    bCtx.beginPath();
    bCtx.moveTo(i * tw, 0);
    bCtx.lineTo(i * tw, size);
    bCtx.stroke();
  }
  for (let j = 0; j <= rows; j++) {
    cCtx.beginPath();
    cCtx.moveTo(0, j * th);
    cCtx.lineTo(size, j * th);
    cCtx.stroke();
    bCtx.beginPath();
    bCtx.moveTo(0, j * th);
    bCtx.lineTo(size, j * th);
    bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(6, 2.5);
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(6, 2.5);

  return { map, bumpMap };
}

/* ── Subtle Sunlit-Left to Shaded-Right Warm Floor Wash Texture ── */
export function createFloorShadeTexture(width = 512, height = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, width, 0);
  g.addColorStop(0.0, 'rgba(255, 250, 240, 0.14)');
  g.addColorStop(0.32, 'rgba(255, 248, 236, 0.08)');
  g.addColorStop(0.55, 'rgba(130, 98, 70, 0.0)');
  g.addColorStop(0.82, 'rgba(116, 86, 62, 0.22)');
  g.addColorStop(1.0, 'rgba(104, 76, 54, 0.34)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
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

/* ── Pure Brushed Antique-Brass Backing Texture (Zero Text Wrapped Around Bevels!) ── */
export function createBrassPlateTexture() {
  const w = 512;
  const h = 149;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#DFC48D');
  g.addColorStop(0.45, '#CFA86E');
  g.addColorStop(1, '#A97E46');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(255, 246, 218, 0.24)';
  ctx.lineWidth = 1.5;
  for (let y = 5; y < h; y += 4) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(68, 44, 18, 0.36)';
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/* ── Razor-Sharp Unblurred Engraved Brass Label Decal ("2025–2029") ── */
export function createBrassPlateTextTexture(text = '2025–2029', targetPxW = 320) {
  const w = Math.max(160, Math.min(1024, Math.round(targetPxW)));
  const h = Math.round(w * (0.28 / 1.06));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const paint = () => {
    ctx.clearRect(0, 0, w, h);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = Math.round(h * 0.62);
    ctx.font = `700 ${fontSize}px Georgia, "Playfair Display", serif`;
    ctx.fillStyle = 'rgba(255, 244, 214, 0.42)';
    ctx.fillText(text, w / 2 + 1, h / 2 + 2);
    ctx.fillStyle = '#1E1107';
    ctx.fillText(text, w / 2, h / 2 + 1);
  };
  paint();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      paint();
      tex.needsUpdate = true;
    });
  }
  return tex;
}

/* ── Razor-Sharp Unblurred Year Labels Decal ("Yr 1" .. "Yr 4") — Zero shadowBlur! ── */
export function createYearLabelsTexture(
  years = ['Yr 1', 'Yr 2', 'Yr 3', 'Yr 4'],
  activeIdx = 1,
  planeW = 0.62,
  planeH = 1.77,
  spineLen = 1.35,
  targetPxW = 192
) {
  const w = Math.max(96, Math.min(512, Math.round(targetPxW)));
  const h = Math.round(w * (planeH / planeW));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const padFrac = ((planeH - spineLen) / 2) / planeH;
  const topY = h * padFrac;
  const botY = h * (1 - padFrac);
  const step = years.length > 1 ? (botY - topY) / (years.length - 1) : 0;

  const paint = () => {
    ctx.clearRect(0, 0, w, h);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    years.forEach((yr, idx) => {
      const y = Math.round(topY + idx * step);
      const isAct = idx === activeIdx;
      const fSize = Math.round(w * (isAct ? 0.255 : 0.232));
      const xPos = Math.round(w * 0.06);
      ctx.font = `${isAct ? '700' : '600'} ${fSize}px system-ui, -apple-system, "Segoe UI", sans-serif`;
      // Crisp 1px subtle recessed offset instead of blurry shadowBlur!
      ctx.fillStyle = 'rgba(92, 42, 20, 0.34)';
      ctx.fillText(yr, xPos + 1, y + 1);
      ctx.fillStyle = isAct ? '#FFFFFF' : 'rgba(255, 249, 240, 0.96)';
      ctx.fillText(yr, xPos, y);
    });
  };
  paint();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      paint();
      tex.needsUpdate = true;
    });
  }
  return tex;
}

/* ── Razor-Sharp Unblurred Credential Board Texture — Exact 2.98:2.10 Aspect, Zero Mipmap Blur! ── */
export function createCredentialBoardTexture({
  title = 'Bachelor of Technology in Computer Science',
  institution = 'Pranveer Singh Institute of Technology, Kanpur, Uttar Pradesh',
  rows = [],
  targetPxW = 768,
}) {
  // Exact 1.419:1 ratio matching textPlane (2.98 × 2.10)
  const w = Math.max(420, Math.min(2048, Math.round(targetPxW)));
  const h = Math.round(w * (2.1 / 2.98));
  const s = w / 2048; // scale factor relative to design coordinates
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const paint = () => {
    ctx.clearRect(0, 0, w, h);

    const padL = Math.round(44 * s);
    const padR = Math.round(40 * s);
    const maxTextW = w - padL - padR;

    // Title — crisp deep espresso-black
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#120A05';
    ctx.font = `700 ${Math.round(92 * s)}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    ctx.fillText(title, padL, Math.round(196 * s), maxTextW);

    // Subtitle — clear crisp terracotta
    ctx.fillStyle = '#A84822';
    ctx.font = `600 ${Math.round(58 * s)}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    ctx.fillText(institution, padL, Math.round(288 * s), maxTextW);

    // Horizontal rows with razor-sharp contrast & crisp hairlines
    const startY = 394 * s;
    const rowStep = 196 * s;
    const valX = Math.round(484 * s);

    rows.forEach((row, idx) => {
      const topY = Math.round(startY + idx * rowStep);

      if (idx > 0) {
        ctx.strokeStyle = 'rgba(148, 122, 98, 0.44)';
        ctx.lineWidth = Math.max(1, Math.round(2.6 * s));
        ctx.beginPath();
        ctx.moveTo(padL, topY + 0.5);
        ctx.lineTo(w - padR, topY + 0.5);
        ctx.stroke();
      }

      const midY = Math.round(topY + rowStep * 0.56);
      ctx.fillStyle = '#9C4620';
      ctx.font = `700 ${Math.round(44 * s)}px system-ui, -apple-system, "Segoe UI", sans-serif`;
      if ('letterSpacing' in ctx) ctx.letterSpacing = `${(1.2 * s).toFixed(2)}px`;
      ctx.fillText(row.label, padL, midY);
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

      ctx.fillStyle = '#140B06';
      ctx.font = `600 ${Math.round(60 * s)}px system-ui, -apple-system, "Segoe UI", sans-serif`;
      ctx.fillText(row.value, valX, midY, w - valX - padR);
    });
  };

  paint();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      paint();
      tex.needsUpdate = true;
    });
  }
  return tex;
}
