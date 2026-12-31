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

  // Grout base
  cCtx.fillStyle = '#D8C9B5';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#606060';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#E6E6E6';
  rCtx.fillRect(0, 0, size, size);

  const cols = 2;
  const rows = 2;
  const pad = 4;
  const tw = size / cols;
  const th = size / rows;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x0 = col * tw + pad;
      const y0 = row * th + pad;
      const w = tw - pad * 2;
      const h = th - pad * 2;

      const delta = (rand() - 0.5) * 14;
      const rr = Math.round(234 + delta);
      const gg = Math.round(220 + delta * 0.92);
      const bb = Math.round(202 + delta * 0.85);

      cCtx.fillStyle = `rgb(${rr}, ${gg}, ${bb})`;
      cCtx.fillRect(x0, y0, w, h);

      bCtx.fillStyle = '#929292';
      bCtx.fillRect(x0, y0, w, h);

      const roughTone = Math.round(196 + (rand() - 0.5) * 18);
      rCtx.fillStyle = `rgb(${roughTone}, ${roughTone}, ${roughTone})`;
      rCtx.fillRect(x0, y0, w, h);

      // Subtle travertine mineral veins
      cCtx.save();
      cCtx.beginPath();
      cCtx.rect(x0, y0, w, h);
      cCtx.clip();

      for (let v = 0; v < 28; v++) {
        const vy = y0 + rand() * h;
        const light = rand() > 0.45;
        cCtx.strokeStyle = light
          ? 'rgba(255, 250, 242, 0.24)'
          : 'rgba(176, 152, 126, 0.14)';
        cCtx.lineWidth = 1.5 + rand() * 4.5;
        cCtx.beginPath();
        cCtx.moveTo(x0 - 8, vy);
        cCtx.bezierCurveTo(
          x0 + w * 0.35,
          vy + (rand() - 0.5) * 14,
          x0 + w * 0.65,
          vy + (rand() - 0.5) * 14,
          x0 + w + 8,
          vy + (rand() - 0.5) * 8
        );
        cCtx.stroke();

        bCtx.strokeStyle = light ? 'rgba(165,165,165,0.2)' : 'rgba(122,122,122,0.2)';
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

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(repeatX, repeatY);

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(repeatX, repeatY);

  return { map, bumpMap, roughnessMap };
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

function drawStatusPill(ctx, w, status) {
  const label = `• ${status}`;
  const pillW = status === 'LIVE' ? 104 : 138;
  const pillH = 38;
  const px = w - pillW - 26;
  const py = 24;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(px, py, pillW, pillH, pillH / 2);
  ctx.fillStyle =
    status === 'LIVE'
      ? 'rgba(196, 230, 206, 0.94)'
      : 'rgba(246, 232, 212, 0.94)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(46, 30, 22, 0.12)';
  ctx.stroke();

  ctx.fillStyle = status === 'LIVE' ? '#245B3A' : '#6A462B';
  ctx.font = '800 18px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, px + pillW / 2, py + pillH / 2 + 1);
  ctx.restore();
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
  tex.anisotropy = 4;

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
