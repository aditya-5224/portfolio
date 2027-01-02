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

/* ── Matte Travertine Floor Tile PBR Textures (Albedo + Bump + Roughness) ── */
export function createTravertineTextures(repeatX = 4, repeatY = 14, seed = 505) {
  const size = 512;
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

  // Subtle warm honed travertine grout base
  cCtx.fillStyle = '#D6C5AE';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#6C6C6C';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#E8E8E8';
  rCtx.fillRect(0, 0, size, size);

  const cols = 2;
  const rows = 2;
  const pad = 3;
  const tw = size / cols;
  const th = size / rows;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x0 = col * tw + pad;
      const y0 = row * th + pad;
      const w = tw - pad * 2;
      const h = th - pad * 2;

      const delta = (rand() - 0.5) * 10;
      const rr = Math.round(237 + delta);
      const gg = Math.round(225 + delta * 0.92);
      const bb = Math.round(206 + delta * 0.85);

      cCtx.fillStyle = `rgb(${rr}, ${gg}, ${bb})`;
      cCtx.fillRect(x0, y0, w, h);

      bCtx.fillStyle = '#929292';
      bCtx.fillRect(x0, y0, w, h);

      const roughTone = Math.round(202 + (rand() - 0.5) * 16);
      rCtx.fillStyle = `rgb(${roughTone}, ${roughTone}, ${roughTone})`;
      rCtx.fillRect(x0, y0, w, h);

      // Soft warm honed travertine mineral veins
      cCtx.save();
      cCtx.beginPath();
      cCtx.rect(x0, y0, w, h);
      cCtx.clip();

      for (let v = 0; v < 24; v++) {
        const vy = y0 + rand() * h;
        const light = rand() > 0.45;
        cCtx.strokeStyle = light
          ? 'rgba(255, 251, 244, 0.28)'
          : 'rgba(182, 160, 134, 0.12)';
        cCtx.lineWidth = 1.6 + rand() * 4.2;
        cCtx.beginPath();
        cCtx.moveTo(x0 - 8, vy);
        cCtx.bezierCurveTo(
          x0 + w * 0.35,
          vy + (rand() - 0.5) * 12,
          x0 + w * 0.65,
          vy + (rand() - 0.5) * 12,
          x0 + w + 8,
          vy + (rand() - 0.5) * 8
        );
        cCtx.stroke();

        bCtx.strokeStyle = light ? 'rgba(155,155,155,0.16)' : 'rgba(130,130,130,0.16)';
        bCtx.lineWidth = 1 + rand() * 2;
        bCtx.stroke();
      }
      cCtx.restore();
    }
  }

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(repeatX, repeatY);
  bumpMap.anisotropy = 4;

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(repeatX, repeatY);

  return { map, bumpMap, roughnessMap };
}

/* ── Sunlit Gallery Plaster Wall Texture with Crisp Diagonal Window Beams ── */
export function createSunlitGalleryWallTexture(width = 1536, height = 864) {
  const rand = mulberry32(614);
  const cCanvas = document.createElement('canvas');
  cCanvas.width = width;
  cCanvas.height = height;
  const cCtx = cCanvas.getContext('2d');

  // Horizontal warm plaster sweep: bright sunlit left -> greige center -> muted taupe right
  const baseGrad = cCtx.createLinearGradient(0, 0, width, height * 0.85);
  baseGrad.addColorStop(0.0, '#E6D9C7');
  baseGrad.addColorStop(0.24, '#DDD0BE');
  baseGrad.addColorStop(0.50, '#D1C1AE');
  baseGrad.addColorStop(0.76, '#C4B19B');
  baseGrad.addColorStop(1.0, '#B9A48C');
  cCtx.fillStyle = baseGrad;
  cCtx.fillRect(0, 0, width, height);

  // Subtle organic Venetian limewash clouds (smooth, moire-free)
  for (let i = 0; i < 320; i++) {
    const cx = rand() * width;
    const cy = rand() * height;
    const rx = 44 + rand() * 155;
    const ry = 24 + rand() * 96;
    const rot = rand() * Math.PI;
    const light = rand() > 0.48;
    const alpha = 0.04 + rand() * 0.055;
    cCtx.save();
    cCtx.translate(cx, cy);
    cCtx.rotate(rot);
    cCtx.scale(rx, ry);
    const g = cCtx.createRadialGradient(0, 0, 0.05, 0, 0, 1);
    if (light) {
      g.addColorStop(0, `rgba(246, 239, 228, ${alpha})`);
      g.addColorStop(1, 'rgba(246, 239, 228, 0)');
    } else {
      g.addColorStop(0, `rgba(154, 132, 108, ${alpha})`);
      g.addColorStop(1, 'rgba(154, 132, 108, 0)');
    }
    cCtx.fillStyle = g;
    cCtx.beginPath();
    cCtx.arc(0, 0, 1, 0, Math.PI * 2);
    cCtx.fill();
    cCtx.restore();
  }

  // Sunlit diagonal window light sweeping onto left side wall (#F4EDE2)
  const sunPoly = (pts, color, blurPx) => {
    cCtx.save();
    cCtx.filter = `blur(${blurPx}px)`;
    cCtx.fillStyle = color;
    cCtx.beginPath();
    pts.forEach(([x, y], i) =>
      i === 0 ? cCtx.moveTo(x * width, y * height) : cCtx.lineTo(x * width, y * height)
    );
    cCtx.closePath();
    cCtx.fill();
    cCtx.restore();
  };

  // Broad luminous wash across left third of the wall
  sunPoly(
    [
      [0.0, 0.0],
      [0.24, 0.0],
      [0.39, 0.34],
      [0.30, 0.98],
      [0.0, 0.98],
    ],
    'rgba(250, 244, 235, 0.62)',
    20
  );

  // Two bright window pane beams
  sunPoly(
    [
      [0.05, 0.0],
      [0.17, 0.0],
      [0.29, 0.30],
      [0.14, 0.36],
    ],
    'rgba(255, 250, 242, 0.66)',
    10
  );
  sunPoly(
    [
      [0.01, 0.24],
      [0.19, 0.44],
      [0.26, 0.92],
      [0.04, 0.94],
    ],
    'rgba(254, 248, 238, 0.56)',
    12
  );

  // Diagonal mullion shadow stripes cutting gracefully across left wall
  sunPoly(
    [
      [0.0, 0.14],
      [0.24, 0.34],
      [0.22, 0.41],
      [0.0, 0.22],
    ],
    'rgba(176, 158, 138, 0.38)',
    8
  );
  sunPoly(
    [
      [0.0, 0.40],
      [0.20, 0.57],
      [0.18, 0.63],
      [0.0, 0.47],
    ],
    'rgba(176, 158, 138, 0.32)',
    8
  );
  // Subtle vertical far-left corner shading
  const leftEdge = cCtx.createLinearGradient(0, 0, width * 0.10, 0);
  leftEdge.addColorStop(0, 'rgba(156, 136, 114, 0.28)');
  leftEdge.addColorStop(1, 'rgba(156, 136, 114, 0)');
  cCtx.fillStyle = leftEdge;
  cCtx.fillRect(0, 0, width * 0.11, height);

  // Gentle soft shadow falloff on far right wall
  const rightShade = cCtx.createRadialGradient(
    width * 0.96, height * 0.72, width * 0.05,
    width * 0.90, height * 0.65, width * 0.42
  );
  rightShade.addColorStop(0, 'rgba(138, 116, 92, 0.28)');
  rightShade.addColorStop(1, 'rgba(138, 116, 92, 0)');
  cCtx.fillStyle = rightShade;
  cCtx.fillRect(0, 0, width, height);

  // Fine mineral grain
  const img = cCtx.getImageData(0, 0, width, height);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (rand() - 0.5) * 3.8;
    img.data[i] = Math.min(255, Math.max(0, img.data[i] + n));
    img.data[i + 1] = Math.min(255, Math.max(0, img.data[i + 1] + n));
    img.data[i + 2] = Math.min(255, Math.max(0, img.data[i + 2] + n));
  }
  cCtx.putImageData(img, 0, 0);

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping;
  map.anisotropy = 8;
  return map;
}

/* ── Small Ivory Peeking Pedestal Label Texture ("02 · Helping Bug") ── */
export function createPeekingPedestalLabelTexture(index, title) {
  const w = 512;
  const h = 112;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, w, h);

  const num = String(index + 1).padStart(2, '0');
  const maxChars = 14;
  const shortTitle = title.length > maxChars ? `${title.slice(0, maxChars - 1)}…` : title;
  const label = `${num} · ${shortTitle}`;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 44px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.fillStyle = '#3B281E';
  ctx.fillText(label, w / 2, h / 2, w - 36);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/* ── 16:9 Display Screen Texture with Proper Cover-Fit + Fallback Card ── */
function drawFallbackProjectCard(ctx, w, h, project) {
  // Architectural warm dark charcoal editorial screen matching museum monitors
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#1D1815');
  bg.addColorStop(0.55, '#2A201B');
  bg.addColorStop(1, '#181412');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle warm terracotta radial glow
  const glow = ctx.createRadialGradient(w * 0.72, h * 0.35, 30, w * 0.72, h * 0.35, w * 0.48);
  glow.addColorStop(0, 'rgba(194, 109, 69, 0.32)');
  glow.addColorStop(1, 'rgba(194, 109, 69, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Subtle fine geometric grid
  ctx.strokeStyle = 'rgba(255, 244, 230, 0.06)';
  ctx.lineWidth = 1.5;
  for (let gx = 0; gx < w; gx += 64) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }
  for (let gy = 0; gy < h; gy += 64) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }

  // Category pill
  ctx.fillStyle = 'rgba(250, 245, 238, 0.12)';
  ctx.strokeStyle = 'rgba(250, 245, 238, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(72, 165, 210, 42, 21);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#F3C8A8';
  ctx.font = '700 20px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(project.category.toUpperCase(), 96, 187);

  // Title & subtitle
  ctx.fillStyle = '#FAF5EE';
  ctx.font = '600 84px Georgia, "Playfair Display", serif';
  ctx.fillText(project.title, 72, 278);

  ctx.fillStyle = '#D9946C';
  ctx.font = '500 32px system-ui, -apple-system, sans-serif';
  ctx.fillText(project.subtitle, 72, 344);

  // Tech pills row
  let tx = 72;
  ctx.font = '600 21px system-ui, -apple-system, sans-serif';
  (project.techStack || []).slice(0, 4).forEach((tech) => {
    const pw = ctx.measureText(tech).width + 36;
    ctx.fillStyle = 'rgba(250, 245, 238, 0.1)';
    ctx.beginPath();
    ctx.roundRect(tx, 398, pw, 42, 21);
    ctx.fill();
    ctx.fillStyle = '#EDE2D3';
    ctx.fillText(tech, tx + 18, 420);
    tx += pw + 14;
  });
}

export function createProjectScreenTexture(project) {
  const w = 1024;
  const h = 576; // exact 16:9
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  drawFallbackProjectCard(ctx, w, h, project);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  if (typeof Image !== 'undefined' && project.screenshot) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => {
      const commit = () => {
        ctx.clearRect(0, 0, w, h);
        // Deep matte OLED backing behind crisp uncropped screenshot
        ctx.fillStyle = '#0B0A09';
        ctx.fillRect(0, 0, w, h);

        const padX = 18;
        const padY = 16;
        const availW = w - padX * 2;
        const availH = h - padY * 2;
        const scale = Math.min(availW / Math.max(1, img.width), availH / Math.max(1, img.height));
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
        tex.needsUpdate = true;
      };
      if (typeof img.decode === 'function') {
        img.decode().then(commit).catch(commit);
      } else {
        commit();
      }
    };
    img.onerror = () => {
      // Keep crisp high-resolution architectural fallback preview silently
    };
    img.src = project.screenshot;
  }

  return tex;
}
