import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')));
  } catch {
    return false;
  }
}

/* ════════════════════════════════════════════════════════════════
   HIGH-RES PROCEDURAL PBR TEXTURES (512x512 Albedo + Bump)
   ════════════════════════════════════════════════════════════════ */
/* ── Organic Limewash Plaster Texture (NO diagonal sine stripes!) ── */
function createPlasterTextures(baseRgb = [223, 200, 175], mottleStrength = 10, repeat = 2) {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  // Soft base fill
  cCtx.fillStyle = `rgb(${baseRgb[0]}, ${baseRgb[1]}, ${baseRgb[2]})`;
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Organic cloudy trowel blotches (no repeating stripes!)
  for (let i = 0; i < 160; i++) {
    const cx = Math.random() * size;
    const cy = Math.random() * size;
    const r = 24 + Math.random() * 68;
    const delta = (Math.random() - 0.5) * mottleStrength * 1.4;
    const rr = Math.min(255, Math.max(0, Math.round(baseRgb[0] + delta)));
    const gg = Math.min(255, Math.max(0, Math.round(baseRgb[1] + delta * 0.92)));
    const bb = Math.min(255, Math.max(0, Math.round(baseRgb[2] + delta * 0.84)));

    const grad = cCtx.createRadialGradient(cx, cy, 2, cx, cy, r);
    grad.addColorStop(0, `rgba(${rr}, ${gg}, ${bb}, 0.28)`);
    grad.addColorStop(1, `rgba(${rr}, ${gg}, ${bb}, 0)`);
    cCtx.fillStyle = grad;
    cCtx.fillRect(cx - r, cy - r, r * 2, r * 2);

    const bShade = Math.min(255, Math.max(0, Math.round(128 + delta * 3)));
    const bGrad = bCtx.createRadialGradient(cx, cy, 2, cx, cy, r);
    bGrad.addColorStop(0, `rgba(${bShade}, ${bShade}, ${bShade}, 0.22)`);
    bGrad.addColorStop(1, `rgba(128, 128, 128, 0)`);
    bCtx.fillStyle = bGrad;
    bCtx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  // Subtle fine stucco grain
  const cImg = cCtx.getImageData(0, 0, size, size);
  const bImg = bCtx.getImageData(0, 0, size, size);
  for (let i = 0; i < cImg.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 6;
    cImg.data[i] = Math.min(255, Math.max(0, cImg.data[i] + n));
    cImg.data[i + 1] = Math.min(255, Math.max(0, cImg.data[i + 1] + n));
    cImg.data[i + 2] = Math.min(255, Math.max(0, cImg.data[i + 2] + n));
    bImg.data[i] = bImg.data[i + 1] = bImg.data[i + 2] = Math.min(255, Math.max(0, bImg.data[i] + n * 2.5));
  }
  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeat, repeat);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(repeat, repeat);

  return { map, bumpMap };
}

function createWoodTextures(baseHex = '#BA8355', grainHex = '#8A5630', vertical = false) {
  const size = 512;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const ctx = cCanvas.getContext('2d');

  const bCanvas = document.createElement('canvas');
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  if (vertical) {
    ctx.translate(size / 2, size / 2);
    ctx.rotate(Math.PI / 2);
    ctx.translate(-size / 2, -size / 2);
    bCtx.translate(size / 2, size / 2);
    bCtx.rotate(Math.PI / 2);
    bCtx.translate(-size / 2, -size / 2);
  }

  for (let i = 0; i < 110; i++) {
    const y = (i / 110) * size;
    const lw = 0.8 + (i % 5) * 0.65;
    ctx.strokeStyle = grainHex;
    ctx.globalAlpha = 0.12 + (i % 4) * 0.045;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(160, y + Math.sin(i * 0.65) * 7, 350, y - Math.cos(i * 0.48) * 7, size, y);
    ctx.stroke();

    bCtx.strokeStyle = i % 2 === 0 ? '#656565' : '#9a9a9a';
    bCtx.globalAlpha = 0.25;
    bCtx.lineWidth = lw;
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.bezierCurveTo(160, y + Math.sin(i * 0.65) * 7, 350, y - Math.cos(i * 0.48) * 7, size, y);
    bCtx.stroke();
  }

  // Subtle natural oak fiber noise
  ctx.globalAlpha = 0.06;
  ctx.fillStyle = grainHex;
  for (let k = 0; k < 220; k++) {
    ctx.fillRect(Math.random() * size, Math.random() * size, 28 + Math.random() * 60, 1.5);
  }

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

function createContactShadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(256, 256, 28, 256, 256, 252);
  grad.addColorStop(0, 'rgba(92, 59, 36, 0.38)');
  grad.addColorStop(0.5, 'rgba(92, 59, 36, 0.16)');
  grad.addColorStop(1, 'rgba(92, 59, 36, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createKeyboardTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#312b28';
  ctx.fillRect(0, 0, 512, 256);

  const rows = 5;
  const cols = 13;
  const gapX = 6;
  const gapY = 8;
  const keyW = (512 - gapX * (cols + 1)) / cols;
  const keyH = (256 - gapY * (rows + 1)) / rows;

  ctx.fillStyle = '#1b1715';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r === rows - 1 && c >= 4 && c <= 8) {
        if (c === 4) {
          ctx.fillRect(gapX + c * (keyW + gapX), gapY + r * (keyH + gapY), keyW * 5 + gapX * 4, keyH);
        }
        continue;
      }
      ctx.fillRect(gapX + c * (keyW + gapX), gapY + r * (keyH + gapY), keyW, keyH);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWindowGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
  grad.addColorStop(0, 'rgba(255, 224, 182, 0.72)');
  grad.addColorStop(0.55, 'rgba(244, 206, 168, 0.3)');
  grad.addColorStop(1, 'rgba(232, 194, 160, 0.04)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLabelTexture(text, bg = '#EAE0D0', fg = '#2B1E16') {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 768, 192);
  ctx.strokeStyle = 'rgba(110,72,42,0.28)';
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 756, 180);
  ctx.fillStyle = fg;
  ctx.font = '800 72px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 384, 98);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCodeScreenTexture(cursorVisible = true, name = 'Aditya Yadav') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#1E1815';
  ctx.fillRect(0, 0, 512, 320);

  ctx.fillStyle = '#2B221E';
  ctx.fillRect(0, 0, 512, 32);
  ['#FF5F57', '#FEBC2E', '#28C840'].forEach((c, idx) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(20 + idx * 17, 16, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = '#A8968B';
  ctx.font = '600 12px monospace';
  ctx.fillText('developer.ts', 214, 20);

  const lines = [
    { tokens: [['const ', '#E07A5F'], ['dev', '#F4F1DE'], [' = ', '#A8968B'], ['new ', '#E07A5F'], ['Developer', '#F2CC8F'], ['({', '#A8968B']] },
    { tokens: [['  name: ', '#A8968B'], [`'${name}'`, '#81B29A'], [',', '#A8968B']] },
    { tokens: [['  skills: [', '#A8968B'], [`'React'`, '#81B29A'], [', ', '#A8968B'], [`'Node'`, '#81B29A'], ['],', '#A8968B']] },
    { tokens: [['  focus: [', '#A8968B'], [`'AI'`, '#81B29A'], [', ', '#A8968B'], [`'Systems'`, '#81B29A'], ['],', '#A8968B']] },
    { tokens: [['});', '#A8968B']] },
  ];

  ctx.font = '19px ui-monospace, SFMono-Regular, Menlo, monospace';
  lines.forEach((line, row) => {
    let x = 28;
    const y = 86 + row * 35;
    line.tokens.forEach(([str, color]) => {
      ctx.fillStyle = color;
      ctx.fillText(str, x, y);
      x += ctx.measureText(str).width;
    });
    if (row === lines.length - 1 && cursorVisible) {
      ctx.fillStyle = '#E07A5F';
      ctx.fillRect(x + 4, y - 16, 9, 20);
    }
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPortraitTexture(base64Pic, name = 'AY') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#EAE0D2';
  ctx.fillRect(0, 0, 512, 512);

  ctx.fillStyle = '#5C4D44';
  ctx.font = 'italic bold 130px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  ctx.fillText(initials || 'AY', 256, 260);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  if (base64Pic) {
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, 512, 512);
      ctx.fillStyle = '#EAE0D2';
      ctx.fillRect(0, 0, 512, 512);
      const scale = Math.max(512 / img.width, 512 / img.height);
      const w = img.width * scale;
      const h = img.height * scale;
      const dx = (512 - w) / 2;
      const dy = (512 - h) * 0.12;
      ctx.filter = 'grayscale(100%) contrast(1.16) sepia(10%)';
      ctx.drawImage(img, dx, dy, w, h);
      ctx.filter = 'none';
      tex.needsUpdate = true;
    };
    img.src = `data:image/png;base64,${base64Pic}`;
  }

  return tex;
}

/* ── Geometry Helpers ── */
function createRoundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function createHeartLeafGeometry(length = 0.13, width = 0.078) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(width * 1.1, length * 0.22, width * 0.9, length * 0.72, 0, length);
  s.bezierCurveTo(-width * 0.9, length * 0.72, -width * 1.1, length * 0.22, 0, 0);
  return new THREE.ShapeGeometry(s, 8);
}

function createFleshyPetalGeometry(length = 0.09, width = 0.036) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(width, length * 0.28, width * 0.95, length * 0.78, 0, length);
  s.bezierCurveTo(-width * 0.95, length * 0.78, -width, length * 0.28, 0, 0);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.012,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.004,
    bevelThickness: 0.004,
  });
  return geo;
}

function fitCameraToDiorama(camera, width, height) {
  const safeW = Math.max(width, 200);
  const safeH = Math.max(height, 200);
  const aspect = safeW / safeH;
  camera.aspect = aspect;
  camera.updateProjectionMatrix();

  const vFovRad = THREE.MathUtils.degToRad(camera.fov);
  const hFovRad = 2 * Math.atan(Math.tan(vFovRad / 2) * aspect);

  const halfHeightNeeded = 2.04;
  const halfWidthNeeded = 3.16;

  const distY = halfHeightNeeded / Math.tan(vFovRad / 2);
  const distX = halfWidthNeeded / Math.tan(hFovRad / 2);
  const dist = Math.max(distY, distX) * 1.09;

  camera.position.set(0, dist * 0.21, dist * 0.98);
  camera.lookAt(0, 0.02, 0);
}

export default function WorkspaceDiorama3D({
  profilePic,
  name = 'Aditya Yadav',
  isActive = true,
}) {
  const mountRef = useRef(null);
  const activeRef = useRef(isActive);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    activeRef.current = isActive;
  }, [isActive]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!supportsWebGL()) {
      setFallback(true);
      return;
    }

    const container = mountRef.current;
    if (!container) return;

    const isMobile = window.innerWidth < 768;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    fitCameraToDiorama(camera, width, height);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    if (!isMobile) {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    container.appendChild(renderer.domElement);

    // ── Soft Studio Environment Reflection (balanced so walls stay rich!) ──
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.24;

    // ── Layered Warm Sunlit Studio Lighting Rig ──
    const hemiLight = new THREE.HemisphereLight(0xfff1de, 0xb07f58, 0.48);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffdfba, 1.65);
    keyLight.position.set(-4.5, 8.5, 7.5);
    if (!isMobile) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 25;
      keyLight.shadow.camera.left = -4.6;
      keyLight.shadow.camera.right = 4.6;
      keyLight.shadow.camera.top = 4.6;
      keyLight.shadow.camera.bottom = -4.6;
      keyLight.shadow.bias = -0.0003;
      keyLight.shadow.normalBias = 0.03;
      keyLight.shadow.radius = 4;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffd2a8, 0.58);
    rimLight.position.set(5.5, 5.2, -6.5);
    scene.add(rimLight);

    // ── Resource Trackers ──
    const geometries = [];
    const materials = [];
    const textures = [];
    const trackGeo = (g) => { geometries.push(g); return g; };
    const trackMat = (m) => { materials.push(m); return m; };
    const trackTex = (t) => { textures.push(t); return t; };

    // ── Procedural PBR Material Library (Rich Warm Saturation!) ──
    const plaster = createPlasterTextures([223, 200, 175], 11, 2);
    trackTex(plaster.map);
    trackTex(plaster.bumpMap);

    const terracottaPlaster = createPlasterTextures([185, 91, 52], 12, 2);
    trackTex(terracottaPlaster.map);
    trackTex(terracottaPlaster.bumpMap);

    const oakH = createWoodTextures('#BA8355', '#8C5630', false);
    trackTex(oakH.map);
    trackTex(oakH.bumpMap);

    const oakV = createWoodTextures('#B37B4E', '#834E29', true);
    trackTex(oakV.map);
    trackTex(oakV.bumpMap);

    const darkWalnut = createWoodTextures('#6E472D', '#4A2E1B', true);
    trackTex(darkWalnut.map);
    trackTex(darkWalnut.bumpMap);

    const creamWallMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: plaster.map,
        bumpMap: plaster.bumpMap,
        bumpScale: 0.014,
        roughness: 0.9,
        metalness: 0.01,
      })
    );
    const ivoryPlinthMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: plaster.map,
        bumpMap: plaster.bumpMap,
        bumpScale: 0.012,
        color: 0xf0dfcc,
        roughness: 0.91,
        metalness: 0.01,
      })
    );
    const terracottaMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: terracottaPlaster.map,
        bumpMap: terracottaPlaster.bumpMap,
        bumpScale: 0.014,
        roughness: 0.86,
        metalness: 0.02,
      })
    );
    const oakMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: oakH.map,
        bumpMap: oakH.bumpMap,
        bumpScale: 0.012,
        roughness: 0.62,
        metalness: 0.04,
      })
    );
    const oakVertMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: oakV.map,
        bumpMap: oakV.bumpMap,
        bumpScale: 0.012,
        roughness: 0.64,
        metalness: 0.04,
      })
    );
    const walnutMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: darkWalnut.map,
        bumpMap: darkWalnut.bumpMap,
        bumpScale: 0.012,
        roughness: 0.72,
        metalness: 0.03,
      })
    );
    const clayTerraMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xbd623c, roughness: 0.8, metalness: 0.02 })
    );
    const clayCreamMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xdfd0be, roughness: 0.82, metalness: 0.02 })
    );
    const clayTaupeMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x9e6346, roughness: 0.84, metalness: 0.02 })
    );
    const bookCreamMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xe8dac8, roughness: 0.86, metalness: 0.0 })
    );
    const bookTerraMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xbc6e4b, roughness: 0.86, metalness: 0.0 })
    );
    const bookTaupeMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xb8987f, roughness: 0.86, metalness: 0.0 })
    );
    const bookCinnamonMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x9e5e42, roughness: 0.86, metalness: 0.0 })
    );
    const soilMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x3f2e24, roughness: 0.96, metalness: 0.0 })
    );
    const ropeMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xb8956e, roughness: 0.94, metalness: 0.0 })
    );
    const leafMat1 = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x5c7f48,
        roughness: 0.68,
        metalness: 0.02,
        side: THREE.DoubleSide,
      })
    );
    const leafMat2 = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x456537,
        roughness: 0.74,
        metalness: 0.02,
        side: THREE.DoubleSide,
      })
    );
    const succulentMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x739360,
        roughness: 0.6,
        metalness: 0.02,
        side: THREE.DoubleSide,
      })
    );
    const lampShadeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfff2dc,
        emissive: 0xffbd73,
        emissiveIntensity: 0.92,
        roughness: 0.65,
        side: THREE.DoubleSide,
      })
    );
    const orbGlassMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xfff4df,
        emissive: 0xffc67d,
        emissiveIntensity: 1.15,
        roughness: 0.22,
        transmission: 0.28,
      })
    );
    const windowGlowTex = trackTex(createWindowGlowTexture());
    const windowGlowMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: windowGlowTex,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const aluminumMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xc8c2ba, metalness: 0.78, roughness: 0.28 })
    );
    const darkIronMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x2f2825, metalness: 0.68, roughness: 0.48 })
    );
    const brassMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xcfa05a, metalness: 0.78, roughness: 0.34 })
    );
    const paperMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf4ede3, roughness: 0.9, metalness: 0.0 })
    );
    const coffeeMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: 0.25, metalness: 0.05 })
    );
    const shadowTex = trackTex(createContactShadowTexture());
    const shadowMat = trackMat(
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.92, depthWrite: false })
    );

    // ── Master Diorama Group (shifted slightly up & scaled ~92% so full plinth clears bottom dock) ──
    const diorama = new THREE.Group();
    diorama.position.set(0, 0.24, 0);
    diorama.scale.setScalar(0.92);
    scene.add(diorama);

    // Soft Floor Contact Shadow
    const floorShadow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(7.1, 5.8)), shadowMat);
    floorShadow.rotation.x = -Math.PI / 2;
    floorShadow.position.set(0.05, -1.56, -0.18);
    diorama.add(floorShadow);

    // ════════════════════════════════════════════════════════════
    // 1. MULTI-TIER CURVED BASE PLATFORM, DAIS & REAR 3-STEP STAIR
    // ════════════════════════════════════════════════════════════
    const plinthShape = createRoundedRectShape(5.55, 4.4, 1.4);
    const plinth = new THREE.Mesh(
      trackGeo(
        new THREE.ExtrudeGeometry(plinthShape, {
          depth: 0.16,
          bevelEnabled: true,
          bevelSegments: 3,
          bevelSize: 0.05,
          bevelThickness: 0.045,
          curveSegments: 32,
        })
      ),
      ivoryPlinthMat
    );
    plinth.rotation.x = -Math.PI / 2;
    plinth.position.set(0.05, -1.52, -0.18);
    plinth.receiveShadow = true;
    diorama.add(plinth);

    // Foreground Circular Center Dais beneath the Desk
    const dais = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.38, 1.44, 0.13, 64)),
      creamWallMat
    );
    dais.position.set(0.28, -1.295, 0.52);
    dais.receiveShadow = true;
    dais.castShadow = true;
    diorama.add(dais);

    const deskShadow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.95, 1.25)), shadowMat);
    deskShadow.rotation.x = -Math.PI / 2;
    deskShadow.position.set(0.28, -1.228, 0.52);
    diorama.add(deskShadow);

    // Curved Stepped Left Plinth under the lower arch shelf books & atom sculpture
    const frontLeftStepShape = createRoundedRectShape(2.18, 0.96, 0.28);
    const frontLeftStep = new THREE.Mesh(
      trackGeo(
        new THREE.ExtrudeGeometry(frontLeftStepShape, {
          depth: 0.22,
          bevelEnabled: true,
          bevelSegments: 2,
          bevelSize: 0.028,
          bevelThickness: 0.028,
        })
      ),
      ivoryPlinthMat
    );
    frontLeftStep.rotation.x = -Math.PI / 2;
    frontLeftStep.position.set(-1.32, -1.36, -0.02);
    frontLeftStep.receiveShadow = true;
    frontLeftStep.castShadow = true;
    diorama.add(frontLeftStep);

    // Rear Landing Terrace
    const rearTerrace = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.58, 0.36, 0.98)),
      ivoryPlinthMat
    );
    rearTerrace.position.set(0.24, -1.18, -1.24);
    rearTerrace.receiveShadow = true;
    diorama.add(rearTerrace);

    // Subtle round woven cream rug peeking on upper rear landing
    const rearRug = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.46, 0.46, 0.015, 36)),
      clayCreamMat
    );
    rearRug.position.set(-0.32, -0.995, -1.34);
    rearRug.receiveShadow = true;
    diorama.add(rearRug);

    // 3 Smooth Curved Cantilevered Rear Courtyard Steps + soft riser crease shadow strips
    const riserShadowMat = trackMat(
      new THREE.MeshBasicMaterial({ color: 0x5c3b24, transparent: true, opacity: 0.14, depthWrite: false })
    );
    [0, 1, 2].forEach((stepIdx) => {
      const stepShape = createRoundedRectShape(2.56, 0.32, 0.14);
      const step = new THREE.Mesh(
        trackGeo(
          new THREE.ExtrudeGeometry(stepShape, {
            depth: 0.09,
            bevelEnabled: true,
            bevelSegments: 2,
            bevelSize: 0.018,
            bevelThickness: 0.018,
          })
        ),
        ivoryPlinthMat
      );
      step.rotation.x = -Math.PI / 2;
      const sy = -1.1 - stepIdx * 0.11;
      const sz = -1.7 - stepIdx * 0.22;
      step.position.set(0.22, sy, sz);
      step.receiveShadow = true;
      step.castShadow = true;
      diorama.add(step);

      // Crease ambient occlusion strip tucked along step base
      const crease = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.42, 0.08)), riserShadowMat);
      crease.rotation.x = -Math.PI / 2;
      crease.position.set(0.22, sy - 0.012, sz - 0.16);
      diorama.add(crease);
    });

    // 3 Smooth Flat Matte Warm-Grey River Stepping Stones on Lower Rear Floor
    const steppingStoneMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xc9bbae, roughness: 0.92, metalness: 0.01 })
    );
    const stoneGeo = trackGeo(new THREE.CylinderGeometry(0.16, 0.17, 0.032, 24));
    [
      [-0.36, -1.34, -2.32],
      [0.12, -1.34, -2.42],
      [0.62, -1.34, -2.3],
    ].forEach(([x, y, z]) => {
      const stone = new THREE.Mesh(stoneGeo, steppingStoneMat);
      stone.position.set(x, y, z);
      stone.receiveShadow = true;
      diorama.add(stone);
    });

    // Curved Stepped Right Terrace
    const ledgeShape = createRoundedRectShape(1.4, 1.5, 0.2);
    const rightLedge = new THREE.Mesh(
      trackGeo(
        new THREE.ExtrudeGeometry(ledgeShape, {
          depth: 0.48,
          bevelEnabled: true,
          bevelSegments: 2,
          bevelSize: 0.028,
          bevelThickness: 0.028,
        })
      ),
      creamWallMat
    );
    rightLedge.rotation.x = -Math.PI / 2;
    rightLedge.position.set(1.88, -1.36, 0.05);
    rightLedge.castShadow = true;
    rightLedge.receiveShadow = true;
    diorama.add(rightLedge);

    // ════════════════════════════════════════════════════════════
    // 2. LEFT MONOLITH WALL — CLEAN THICK BEVELED PASS-THROUGH ARCH
    //    (NO stray orange halos or clipping rims on the back face!)
    // ════════════════════════════════════════════════════════════
    const archWallGroup = new THREE.Group();
    archWallGroup.position.set(-1.42, -1.36, -0.35);
    archWallGroup.rotation.y = 0.18;
    diorama.add(archWallGroup);

    const wallShape = new THREE.Shape();
    wallShape.moveTo(-1.2, 0);
    wallShape.lineTo(1.2, 0);
    wallShape.lineTo(1.2, 2.92);
    wallShape.lineTo(-1.2, 2.92);
    wallShape.closePath();

    const archHole = new THREE.Path();
    archHole.moveTo(-0.78, 0.85);
    archHole.lineTo(0.78, 0.85);
    archHole.lineTo(0.78, 1.88);
    archHole.absarc(0, 1.88, 0.78, 0, Math.PI, false);
    archHole.closePath();
    wallShape.holes.push(archHole);

    const archWall = new THREE.Mesh(
      trackGeo(
        new THREE.ExtrudeGeometry(wallShape, {
          depth: 0.52,
          bevelEnabled: true,
          bevelSegments: 3,
          bevelSize: 0.028,
          bevelThickness: 0.028,
          curveSegments: 36,
        })
      ),
      creamWallMat
    );
    archWall.position.set(0, 0, -0.26);
    archWall.castShadow = true;
    archWall.receiveShadow = true;
    archWallGroup.add(archWall);

    // Front-only Portrait & Terracotta Arch Group (fades out smoothly from rear 180° view!)
    const portraitArchGroup = new THREE.Group();
    archWallGroup.add(portraitArchGroup);

    const fadeMaterials = [];
    const registerFadeMat = (m) => {
      m.transparent = true;
      m.opacity = 1;
      fadeMaterials.push(m);
      trackMat(m);
      return m;
    };

    const frontNicheShape = new THREE.Shape();
    frontNicheShape.moveTo(-0.77, 0.85);
    frontNicheShape.lineTo(0.77, 0.85);
    frontNicheShape.lineTo(0.77, 1.88);
    frontNicheShape.absarc(0, 1.88, 0.77, 0, Math.PI, false);
    frontNicheShape.closePath();
    const frontNicheMat = registerFadeMat(
      new THREE.MeshStandardMaterial({
        map: terracottaPlaster.map,
        bumpMap: terracottaPlaster.bumpMap,
        bumpScale: 0.014,
        roughness: 0.88,
        metalness: 0.01,
        side: THREE.FrontSide,
      })
    );
    const frontArchBack = new THREE.Mesh(
      trackGeo(new THREE.ShapeGeometry(frontNicheShape, 36)),
      frontNicheMat
    );
    frontArchBack.position.set(0, 0, 0.02);
    portraitArchGroup.add(frontArchBack);

    // Lower front terracotta niche backplate (underneath oak shelf)
    const lowerFrontNiche = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.56, 0.82, 0.14)),
      terracottaMat
    );
    lowerFrontNiche.position.set(0, 0.42, 0.18);
    archWallGroup.add(lowerFrontNiche);

    // Thick beveled Oak Arch Windowsill / Shelf spanning both front & rear
    const sill = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.66, 0.08, 0.72)),
      oakMat
    );
    sill.position.set(0, 0.85, 0);
    sill.castShadow = true;
    sill.receiveShadow = true;
    archWallGroup.add(sill);

    // Circular Oak Portrait Frame — inside portraitArchGroup so it cleanly fades away at 180°!
    const portraitTex = trackTex(createPortraitTexture(profilePic, name));
    const portraitGroup = new THREE.Group();
    portraitGroup.position.set(-0.08, 1.98, 0.14);
    portraitArchGroup.add(portraitGroup);

    const frameOuterFadeMat = registerFadeMat(
      new THREE.MeshStandardMaterial({
        map: oakH.map,
        bumpMap: oakH.bumpMap,
        bumpScale: 0.012,
        roughness: 0.62,
        metalness: 0.04,
      })
    );
    const frameInnerFadeMat = registerFadeMat(
      new THREE.MeshStandardMaterial({
        map: darkWalnut.map,
        roughness: 0.72,
        metalness: 0.03,
      })
    );
    const portraitDiskFadeMat = registerFadeMat(
      new THREE.MeshStandardMaterial({ map: portraitTex, roughness: 0.65, metalness: 0.02 })
    );

    const frameOuter = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.45, 0.044, 18, 56)),
      frameOuterFadeMat
    );
    frameOuter.castShadow = true;
    portraitGroup.add(frameOuter);

    const frameInner = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.41, 0.014, 12, 48)),
      frameInnerFadeMat
    );
    frameInner.position.z = 0.02;
    portraitGroup.add(frameInner);

    const portraitDisk = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(0.415, 48)),
      portraitDiskFadeMat
    );
    portraitDisk.position.z = 0.015;
    portraitGroup.add(portraitDisk);

    // Flush warm cream emissive downlight lens at top apex of front archway
    const downlightLens = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 0.018, 18)),
      lampShadeMat
    );
    downlightLens.position.set(0, 2.65, 0.15);
    const downlightSpot = new THREE.PointLight(0xffcf96, 1.35, 2.7, 2);
    downlightSpot.position.set(0, 2.52, 0.22);
    archWallGroup.add(downlightLens, downlightSpot);

    // Mid-Century Ceramic Table Lamp on front oak shelf
    const lampGroup = new THREE.Group();
    lampGroup.position.set(0.5, 0.89, 0.16);
    archWallGroup.add(lampGroup);

    const lampPts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.085, 0),
      new THREE.Vector2(0.112, 0.06),
      new THREE.Vector2(0.095, 0.135),
      new THREE.Vector2(0.044, 0.185),
      new THREE.Vector2(0.03, 0.215),
    ];
    const lampBase = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(lampPts, 28)), clayTerraMat);
    lampBase.castShadow = true;
    lampGroup.add(lampBase);

    const lampShade = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.105, 0.17, 0.205, 32, 1, true)),
      lampShadeMat
    );
    lampShade.position.y = 0.295;
    lampGroup.add(lampShade);

    const lampLight = new THREE.PointLight(0xffbd73, 2.1, 4.4, 2);
    lampLight.position.set(0, 0.28, 0.05);
    lampGroup.add(lampLight);

    // Helper: Hardcover book with recessed off-white paper page block
    const bookMats = [bookCreamMat, bookTerraMat, bookTaupeMat, bookCinnamonMat];
    function createBook(w, h, d, mat) {
      const g = new THREE.Group();
      const cover = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), mat);
      cover.castShadow = true;
      cover.receiveShadow = true;
      const pages = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(w * 0.92, h * 0.78, d * 0.93)),
        paperMat
      );
      pages.position.x = w * 0.045;
      g.add(cover, pages);
      return g;
    }

    // Front Upper Arch Shelf: 2 offset horizontal books + lidded cream ceramic candle jar
    const sillBook1 = createBook(0.32, 0.052, 0.21, bookTerraMat);
    sillBook1.position.set(-0.44, 0.916, 0.22);
    const sillBook2 = createBook(0.28, 0.046, 0.19, bookCreamMat);
    sillBook2.position.set(-0.42, 0.965, 0.21);
    sillBook2.rotation.y = 0.14;
    const candleJar = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.058, 0.055, 0.068, 20)),
      clayCreamMat
    );
    candleJar.position.set(-0.08, 0.924, 0.22);
    const candleLid = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.061, 0.061, 0.016, 20)),
      clayCreamMat
    );
    candleLid.position.set(-0.08, 0.962, 0.22);
    archWallGroup.add(sillBook1, sillBook2, candleJar, candleLid);

    // Front Lower Arch Plinth: 5 leaning hardcover books + 3D Terracotta Atom Orbital
    [-0.6, -0.53, -0.46, -0.39, -0.32].forEach((bx, idx) => {
      const h = 0.34 - (idx % 3) * 0.032;
      const sb = createBook(0.052, h, 0.2, bookMats[idx % bookMats.length]);
      sb.position.set(bx, h / 2 + 0.22, 0.34);
      if (idx === 4) sb.rotation.z = -0.11;
      archWallGroup.add(sb);
    });

    const atomGroup = new THREE.Group();
    atomGroup.position.set(0.36, 0.42, 0.35);
    // Solid beveled circular terracotta pedestal disc flush on left plinth
    const atomPedestal = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.13, 0.145, 0.048, 28)),
      clayTerraMat
    );
    atomPedestal.position.y = -0.176;
    atomPedestal.castShadow = true;
    atomPedestal.receiveShadow = true;
    atomGroup.add(atomPedestal);
    const atomRingGeo = trackGeo(new THREE.TorusGeometry(0.155, 0.016, 14, 40));
    [0, Math.PI / 3, -Math.PI / 3].forEach((rot) => {
      const ring = new THREE.Mesh(atomRingGeo, clayTerraMat);
      ring.rotation.set(Math.PI / 3, rot, rot * 0.5);
      atomGroup.add(ring);
    });
    atomGroup.add(new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.04, 18, 18)), clayTerraMat));
    archWallGroup.add(atomGroup);

    // ── REAR (180°) OF LEFT MONOLITH WALL: Pergola, Carriage Lantern, Bench, Blueprints, Vases ──
    const ledgerBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.38, 0.1, 0.14)), oakMat);
    ledgerBeam.position.set(0, 2.74, -0.33);
    ledgerBeam.castShadow = true;
    archWallGroup.add(ledgerBeam);

    [-0.36, -0.49, -0.62].forEach((pz) => {
      const rafter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.34, 0.06, 0.095)), oakMat);
      rafter.position.set(0, 2.83, pz);
      rafter.castShadow = true;
      archWallGroup.add(rafter);
    });

    // Warm honey-oak knee-brace brackets matching overhead rafters
    [-0.84, 0.84].forEach((bx) => {
      const brace = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.09, 0.46, 0.09)), oakMat);
      brace.position.set(bx, 2.54, -0.39);
      brace.rotation.x = 0.68;
      brace.castShadow = true;
      archWallGroup.add(brace);
    });

    // Real Matte Iron Wall-Mounted Carriage Lantern with curved bolted bracket arm
    const lanternGroup = new THREE.Group();
    lanternGroup.position.set(-0.98, 1.84, -0.26);
    const lPlate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.2, 0.036)), darkIronMat);
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.06, 0),
      new THREE.Vector3(0, 0.11, -0.09),
      new THREE.Vector3(0, 0.04, -0.17),
    ]);
    const lArm = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(armCurve, 12, 0.016, 8, false)),
      darkIronMat
    );
    const lCap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.115, 0.085, 4)), darkIronMat);
    lCap.rotation.y = Math.PI / 4;
    lCap.position.set(0, 0.02, -0.17);
    const lBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.025, 0.11)), darkIronMat);
    lBase.position.set(0, -0.17, -0.17);
    const lGlass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.092, 0.16, 0.092)), lampShadeMat);
    lGlass.position.set(0, -0.08, -0.17);
    [[-0.048, -0.048], [0.048, -0.048], [-0.048, 0.048], [0.048, 0.048]].forEach(([cx, cz]) => {
      const bar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.012, 0.175, 0.012)), darkIronMat);
      bar.position.set(cx, -0.08, -0.17 + cz);
      lanternGroup.add(bar);
    });
    const lanternLight = new THREE.PointLight(0xffb86b, 1.35, 3.4, 2);
    lanternLight.position.set(0, -0.08, -0.2);
    lanternGroup.add(lPlate, lArm, lCap, lBase, lGlass, lanternLight);
    archWallGroup.add(lanternGroup);

    // Lower Rear Chunky Oak Plank Bench
    const revBenchTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.86, 0.08, 0.42)), oakMat);
    revBenchTop.position.set(0, 0.42, -0.46);
    revBenchTop.castShadow = true;
    revBenchTop.receiveShadow = true;
    archWallGroup.add(revBenchTop);
    [-0.84, 0.84].forEach((lx) => {
      const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.085, 0.42, 0.36)), oakVertMat);
      leg.position.set(lx, 0.21, -0.46);
      leg.castShadow = true;
      archWallGroup.add(leg);
    });

    // 5 Vertical leaning books on rear bench
    [-0.72, -0.65, -0.58, -0.51, -0.44].forEach((bx, idx) => {
      const h = 0.32 - (idx % 2) * 0.03;
      const b = createBook(0.052, h, 0.2, bookMats[idx % bookMats.length]);
      b.position.set(bx, 0.46 + h / 2, -0.46);
      if (idx === 4) b.rotation.z = -0.09;
      archWallGroup.add(b);
    });

    // 2 Rolled white architectural blueprint scrolls with thin twine bands
    const rollGeo = trackGeo(new THREE.CylinderGeometry(0.05, 0.05, 0.42, 20));
    const bandGeo = trackGeo(new THREE.TorusGeometry(0.052, 0.006, 8, 24));
    [0, 0.11].forEach((rz, i) => {
      const roll = new THREE.Mesh(rollGeo, paperMat);
      roll.rotation.z = Math.PI / 2;
      roll.position.set(0.04, 0.51 + i * 0.02, -0.5 + rz);
      roll.castShadow = true;
      [-0.1, 0.1].forEach((offset) => {
        const band = new THREE.Mesh(bandGeo, ropeMat);
        band.rotation.y = Math.PI / 2;
        band.position.set(0.04 + offset, roll.position.y, roll.position.z);
        archWallGroup.add(band);
      });
      archWallGroup.add(roll);
    });

    // Under-bench: 3 horizontal books + 2 matte ceramic vases
    [0, 1, 2].forEach((i) => {
      const ub = createBook(0.29 - i * 0.02, 0.048, 0.2, bookMats[i % bookMats.length]);
      ub.position.set(-0.44, 0.025 + i * 0.048, -0.46);
      ub.rotation.y = (i - 1) * 0.05;
      archWallGroup.add(ub);
    });

    const vasePts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.058, 0),
      new THREE.Vector2(0.09, 0.075),
      new THREE.Vector2(0.062, 0.145),
      new THREE.Vector2(0.032, 0.185),
      new THREE.Vector2(0.042, 0.215),
    ];
    const vaseGeo = trackGeo(new THREE.LatheGeometry(vasePts, 28));
    const vRear1 = new THREE.Mesh(vaseGeo, clayTerraMat);
    vRear1.position.set(0.25, 0.0, -0.46);
    vRear1.castShadow = true;
    const vRear2 = new THREE.Mesh(vaseGeo, clayCreamMat);
    vRear2.scale.set(0.86, 0.88, 0.86);
    vRear2.position.set(0.46, 0.0, -0.44);
    vRear2.castShadow = true;
    archWallGroup.add(vRear1, vRear2);

    // ════════════════════════════════════════════════════════════
    // 3. CURVED SLATTED CENTER WALL (24 Oak Dowels — visible on BOTH sides!)
    //    Removed flat slatCore slab that was cutting straight through the slats!
    // ════════════════════════════════════════════════════════════
    const slatCount = 24;
    const slatGeo = trackGeo(new THREE.CylinderGeometry(0.036, 0.036, 2.54, 16));
    const slats = new THREE.InstancedMesh(slatGeo, oakVertMat, slatCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < slatCount; i++) {
      const t = i / (slatCount - 1);
      const x = -0.34 + t * 1.66;
      const z = -1.16 - Math.sin(t * Math.PI) * 0.18;
      dummy.position.set(x, -0.09, z);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      slats.setMatrixAt(i, dummy.matrix);
    }
    slats.instanceMatrix.needsUpdate = true;
    slats.castShadow = true;
    slats.receiveShadow = true;
    diorama.add(slats);

    const topRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.76, 0.068, 0.16)), walnutMat);
    topRail.position.set(0.49, 1.18, -1.24);
    diorama.add(topRail);

    // Floating Oak Shelf on Front of Slatted Wall
    const frontShelf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.08, 0.062, 0.31)), oakMat);
    frontShelf.position.set(0.36, 0.52, -1.08);
    frontShelf.castShadow = true;
    diorama.add(frontShelf);

    const sBook1 = createBook(0.28, 0.048, 0.2, bookTerraMat);
    sBook1.position.set(0.08, 0.575, -1.08);
    const sBook2 = createBook(0.24, 0.044, 0.18, bookCreamMat);
    sBook2.position.set(0.08, 0.62, -1.08);
    const sAmphora = new THREE.Mesh(vaseGeo, clayTerraMat);
    sAmphora.scale.set(0.68, 0.78, 0.68);
    sAmphora.position.set(0.06, 0.642, -1.08);
    diorama.add(sBook1, sBook2, sAmphora);

    // ════════════════════════════════════════════════════════════
    // 4. LUSH BOTANICAL FOLIAGE (20-Petal Echeveria, Instanced Ivy)
    // ════════════════════════════════════════════════════════════
    const plantSwayGroups = [];
    const leafGeo = trackGeo(createHeartLeafGeometry(0.135, 0.082));
    const smallLeafGeo = trackGeo(createHeartLeafGeometry(0.095, 0.058));
    const petalGeo = trackGeo(createFleshyPetalGeometry(0.085, 0.036));
    const broadLeafGeo = trackGeo(createHeartLeafGeometry(0.26, 0.125));

    function createLathePot(scale = 1, mat = clayTerraMat) {
      const pts = [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.088 * scale, 0),
        new THREE.Vector2(0.126 * scale, 0.18 * scale),
        new THREE.Vector2(0.136 * scale, 0.215 * scale),
        new THREE.Vector2(0.116 * scale, 0.215 * scale),
      ];
      const g = new THREE.Group();
      const pot = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(pts, 24)), mat);
      pot.castShadow = true;
      pot.receiveShadow = true;
      const soil = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.114 * scale, 20)), soilMat);
      soil.rotation.x = -Math.PI / 2;
      soil.position.y = 0.195 * scale;
      g.add(pot, soil);
      return g;
    }

    function createSucculentRosette(scale = 1) {
      const rosette = new THREE.Group();
      // 3 concentric spiral rings = ~20 fleshy petals
      [
        { count: 9, tilt: 1.12, r: 0.028, s: 1.05 },
        { count: 7, tilt: 0.72, r: 0.017, s: 0.84 },
        { count: 4, tilt: 0.36, r: 0.008, s: 0.6 },
      ].forEach((ring, rIdx) => {
        for (let i = 0; i < ring.count; i++) {
          const a = (i / ring.count) * Math.PI * 2 + rIdx * 0.45;
          const petal = new THREE.Mesh(petalGeo, succulentMat);
          petal.scale.setScalar(scale * ring.s);
          petal.position.set(Math.cos(a) * ring.r * scale, 0.01 * scale, Math.sin(a) * ring.r * scale);
          petal.rotation.set(ring.tilt, a, 0, 'YXZ');
          rosette.add(petal);
        }
      });
      return rosette;
    }

    function createSucculentPot(x, y, z, scale = 1, mat = clayTerraMat) {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      g.add(createLathePot(scale, mat));
      const rosette = createSucculentRosette(scale);
      rosette.position.y = 0.195 * scale;
      g.add(rosette);
      plantSwayGroups.push({ group: rosette, phase: x * 1.3 + z });
      return g;
    }

    function createBroadleafPlant(x, y, z, scale = 1) {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      g.add(createLathePot(scale, clayTerraMat));
      const foliage = new THREE.Group();
      foliage.position.y = 0.195 * scale;
      const stemGeo = trackGeo(new THREE.CylinderGeometry(0.0085, 0.012, 0.36 * scale, 8));
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * Math.PI * 2 + (i % 3) * 0.22;
        const hScale = 0.72 + (i % 3) * 0.2;
        const stalk = new THREE.Group();
        stalk.rotation.y = a;
        const stem = new THREE.Mesh(stemGeo, leafMat2);
        stem.scale.y = hScale;
        stem.position.set(0, 0.15 * scale * hScale, 0.07 * scale);
        stem.rotation.x = 0.42 + (i % 2) * 0.18;
        const leaf = new THREE.Mesh(broadLeafGeo, i % 2 === 0 ? leafMat1 : leafMat2);
        leaf.scale.setScalar(scale * (0.8 + (i % 3) * 0.18));
        leaf.position.set(0, 0.28 * scale * hScale, 0.14 * scale);
        leaf.rotation.x = 1.05 + (i % 2) * 0.15;
        stalk.add(stem, leaf);
        foliage.add(stalk);
      }
      g.add(foliage);
      plantSwayGroups.push({ group: foliage, phase: x + z * 1.4 });
      return g;
    }

    function createTrailingPothos(x, y, z, scale = 1, mat = clayCreamMat, vineLength = 7, withMacrame = false) {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      g.add(createLathePot(scale, mat));

      const foliage = new THREE.Group();
      foliage.position.y = 0.195 * scale;

      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + (i % 2) * 0.2;
        const leaf = new THREE.Mesh(leafGeo, i % 2 === 0 ? leafMat1 : leafMat2);
        leaf.scale.setScalar(scale * (0.84 + (i % 3) * 0.16));
        leaf.position.set(Math.cos(a) * 0.032 * scale, 0.02 * scale, Math.sin(a) * 0.032 * scale);
        leaf.rotation.set(0.95 + (i % 2) * 0.22, a, 0, 'YXZ');
        foliage.add(leaf);
      }

      for (let strand = 0; strand < 2; strand++) {
        for (let v = 0; v < vineLength; v++) {
          const vl = new THREE.Mesh(smallLeafGeo, v % 2 === 0 ? leafMat1 : leafMat2);
          vl.scale.setScalar(scale * (0.94 - v * 0.055));
          vl.position.set(
            (strand === 0 ? -0.05 : 0.06) + Math.sin(v * 0.95) * 0.038,
            -0.04 - v * 0.088,
            0.11 + strand * 0.022
          );
          vl.rotation.set(1.28, (v % 2 === 0 ? 0.45 : -0.45) + strand * 0.2, 0.2);
          foliage.add(vl);
        }
      }

      if (withMacrame) {
        const hookPos = new THREE.Vector3(0, 0.68 * scale, 0);
        [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].forEach((a) => {
          const rimPt = new THREE.Vector3(Math.cos(a) * 0.13 * scale, 0.18 * scale, Math.sin(a) * 0.13 * scale);
          const cord = new THREE.Mesh(
            trackGeo(new THREE.TubeGeometry(new THREE.LineCurve3(rimPt, hookPos), 1, 0.0055, 6, false)),
            ropeMat
          );
          g.add(cord);
        });
        const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.024, 0.005, 8, 16)), brassMat);
        ring.position.copy(hookPos);
        g.add(ring);
      }

      g.add(foliage);
      plantSwayGroups.push({ group: foliage, phase: x * 1.7 + z });
      return g;
    }

    // Dense Instanced Ivy Garlands along top rim of pergola & curved slatted wall
    function createIvyGarland(points, count = 42) {
      const group = new THREE.Group();
      const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
      const stem = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(curve, 28, 0.011, 6, false)), leafMat2);
      group.add(stem);

      const inst = new THREE.InstancedMesh(smallLeafGeo, leafMat1, count);
      const d = new THREE.Object3D();
      for (let i = 0; i < count; i++) {
        const t = i / (count - 1);
        const pos = curve.getPoint(t);
        const s = 0.72 + Math.sin(i * 2.1) * 0.28;
        d.position.set(
          pos.x + Math.sin(i * 3.7) * 0.075,
          pos.y + Math.cos(i * 2.9) * 0.06,
          pos.z + Math.sin(i * 1.9) * 0.075
        );
        d.rotation.set(1.1 + Math.sin(i * 1.3) * 0.45, i * 0.85, Math.cos(i * 1.7) * 0.4);
        d.scale.setScalar(s);
        d.updateMatrix();
        inst.setMatrixAt(i, d.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
      group.add(inst);
      plantSwayGroups.push({ group, phase: points[0][0] * 1.1 });
      return group;
    }

    diorama.add(
      createIvyGarland(
        [[-0.96, 1.5, -0.78], [-0.46, 1.4, -0.95], [-0.28, 1.19, -1.24], [-0.22, 0.56, -1.34]],
        36
      )
    );
    diorama.add(
      createIvyGarland(
        [[-0.26, 1.2, -1.26], [0.24, 1.04, -1.34], [0.82, 1.15, -1.3], [1.24, 1.22, -1.16]],
        44
      )
    );
    diorama.add(
      createIvyGarland(
        [[0.98, 1.18, -1.28], [1.06, 0.7, -1.34], [1.14, 0.28, -1.36]],
        24
      )
    );

    // Front foliage (fuller trailing pothos + ~20% larger succulents)
    diorama.add(createTrailingPothos(0.68, 0.55, -0.99, 0.96, clayCreamMat, 10, false));
    diorama.add(createSucculentPot(2.26, -0.88, 0.38, 1.16, clayTerraMat));
    diorama.add(createSucculentPot(1.82, -1.36, 1.04, 1.02, clayCreamMat));

    // Rear bench succulent pot (on lower arch bench)
    const archBenchSucc = createSucculentPot(0.6, 0.46, -0.46, 0.96, clayTerraMat);
    archWallGroup.add(archBenchSucc);

    // Rear hanging planters (extra lush long cascading vines!), broadleaf floor plant, small cream vase & top-step succulent
    diorama.add(createTrailingPothos(0.16, 0.48, -1.5, 0.92, clayCreamMat, 10, true));
    diorama.add(createTrailingPothos(0.84, 0.28, -1.46, 0.86, clayCreamMat, 9, true));
    diorama.add(createBroadleafPlant(-0.82, -1.34, -2.08, 1.12));
    const floorCreamVase = new THREE.Mesh(vaseGeo, clayCreamMat);
    floorCreamVase.scale.set(0.82, 0.78, 0.82);
    floorCreamVase.position.set(-0.46, -1.34, -2.02);
    diorama.add(floorCreamVase);
    diorama.add(createSucculentPot(-0.76, -1.01, -1.62, 0.78, clayTerraMat));

    // Slender Oak Ladder leaning against left edge of rear slats
    const ladderGroup = new THREE.Group();
    ladderGroup.position.set(-0.18, -1.0, -1.46);
    ladderGroup.rotation.set(0.16, 0.14, 0);
    [-0.17, 0.17].forEach((rx) => {
      const rail = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.024, 0.024, 1.56, 12)), oakVertMat);
      rail.position.set(rx, 0.78, 0);
      rail.castShadow = true;
      ladderGroup.add(rail);
    });
    for (let r = 0; r < 5; r++) {
      const rung = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.017, 0.017, 0.34, 12)), oakMat);
      rung.rotation.z = Math.PI / 2;
      rung.position.set(0, 0.2 + r * 0.28, 0);
      ladderGroup.add(rung);
    }
    diorama.add(ladderGroup);

    // Right-Back Patio Oak Bench with 2 Books & Rectangular Terracotta Planter Box (2 spiral succulents)
    const revBench = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.04, 0.068, 0.36)), oakMat);
    revBench.position.set(0.68, -0.68, -1.54);
    revBench.castShadow = true;
    diorama.add(revBench);
    [-0.42, 0.42].forEach((lx) => {
      const bLeg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.068, 0.3, 0.3)), oakVertMat);
      bLeg.position.set(0.68 + lx, -0.84, -1.54);
      diorama.add(bLeg);
    });
    const rb1 = createBook(0.28, 0.05, 0.2, bookTerraMat);
    rb1.position.set(0.42, -0.62, -1.54);
    const rb2 = createBook(0.25, 0.045, 0.19, bookCreamMat);
    rb2.position.set(0.42, -0.57, -1.54);
    rb2.rotation.y = 0.08;
    const trough = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.4, 0.13, 0.21)), clayTerraMat);
    trough.position.set(0.92, -0.585, -1.54);
    trough.castShadow = true;
    const rRos1 = createSucculentRosette(0.74);
    rRos1.position.set(0.83, -0.515, -1.54);
    const rRos2 = createSucculentRosette(0.68);
    rRos2.position.set(1.01, -0.515, -1.54);
    diorama.add(rb1, rb2, trough, rRos1, rRos2);

    // ════════════════════════════════════════════════════════════
    // 5. RIGHT CURVED CIRCULAR WINDOW WALL + OAK COLLAR + 3 ORBS
    //    Shifted slightly right so center slatted shelf & pothos read clearly at 0°!
    // ════════════════════════════════════════════════════════════
    const rightWallGroup = new THREE.Group();
    rightWallGroup.position.set(1.98, -1.36, -0.48);
    rightWallGroup.rotation.y = -0.78;
    diorama.add(rightWallGroup);

    const rWallShape = new THREE.Shape();
    rWallShape.moveTo(-1.0, 0);
    rWallShape.lineTo(1.0, 0);
    rWallShape.lineTo(1.0, 1.72);
    rWallShape.absarc(0.02, 1.72, 0.98, 0, Math.PI * 0.5, false);
    rWallShape.lineTo(-1.0, 2.7);
    rWallShape.closePath();

    const winHole = new THREE.Path();
    winHole.absarc(0.02, 1.6, 0.58, 0, Math.PI * 2, false);
    rWallShape.holes.push(winHole);

    const rWall = new THREE.Mesh(
      trackGeo(
        new THREE.ExtrudeGeometry(rWallShape, {
          depth: 0.34,
          bevelEnabled: true,
          bevelSegments: 3,
          bevelSize: 0.028,
          bevelThickness: 0.028,
          curveSegments: 36,
        })
      ),
      creamWallMat
    );
    rWall.position.z = -0.17;
    rWall.castShadow = true;
    rWall.receiveShadow = true;
    rightWallGroup.add(rWall);

    // Wide Chamfered Oak Collar Ring projecting on both front & rear faces
    const collarOuter = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.585, 0.068, 20, 60)),
      oakMat
    );
    collarOuter.scale.z = 2.6;
    collarOuter.position.set(0.02, 1.6, 0);
    collarOuter.castShadow = true;
    rightWallGroup.add(collarOuter);

    const winGlowDisc = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.55, 44)), windowGlowMat);
    winGlowDisc.position.set(0.02, 1.6, 0);
    rightWallGroup.add(winGlowDisc);

    // 3 Glowing Warm Frosted Glass Orbs + central warm PointLight
    const orbGeo = trackGeo(new THREE.SphereGeometry(0.068, 24, 24));
    [-0.22, 0, 0.22].forEach((ox) => {
      const orb = new THREE.Mesh(orbGeo, orbGlassMat);
      orb.position.set(0.02 + ox, 1.6, 0);
      rightWallGroup.add(orb);
    });
    const orbLight = new THREE.PointLight(0xffc67d, 1.15, 2.8, 2);
    orbLight.position.set(0.02, 1.6, 0);
    rightWallGroup.add(orbLight);

    // </> Beveled Oak/Terracotta Sculpture (shifted slightly right/higher clear of desk & mug)
    const codeSculpture = new THREE.Group();
    codeSculpture.position.set(1.66, -0.68, -0.14);
    codeSculpture.rotation.y = -0.42;
    const sculpBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.06, 0.16)), oakMat);
    sculpBase.position.y = -0.11;
    codeSculpture.add(sculpBase);
    const slash = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.044, 0.27, 0.05)), clayTerraMat);
    slash.rotation.z = -0.28;
    codeSculpture.add(slash);
    [-0.135, 0.135].forEach((sx, idx) => {
      const armTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 0.135, 0.05)), clayTerraMat);
      armTop.position.set(sx, 0.04, 0);
      armTop.rotation.z = idx === 0 ? -0.65 : 0.65;
      const armBot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 0.135, 0.05)), clayTerraMat);
      armBot.position.set(sx, -0.04, 0);
      armBot.rotation.z = idx === 0 ? 0.65 : -0.65;
      codeSculpture.add(armTop, armBot);
    });
    diorama.add(codeSculpture);

    // FULL-STACK (Front) & Stacked FULL-STACK over BUILD • CREATE (Rear)
    const fsTex = trackTex(createLabelTexture('FULL-STACK', '#E8DAC8', '#3C2D24'));
    const bcTex = trackTex(createLabelTexture('BUILD • CREATE', '#D7BFAA', '#3C2D24'));
    const fsMat = trackMat(new THREE.MeshStandardMaterial({ map: fsTex, roughness: 0.72 }));
    const bcMat = trackMat(new THREE.MeshStandardMaterial({ map: bcTex, roughness: 0.72 }));

    const fsBlockFront = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.105, 0.115)), fsMat);
    fsBlockFront.position.set(1.8, -0.82, 0.48);
    fsBlockFront.rotation.y = -0.28;
    fsBlockFront.castShadow = true;
    diorama.add(fsBlockFront);

    const bcBlock = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.115, 0.135)), bcMat);
    bcBlock.position.set(2.05, -0.79, -0.82);
    bcBlock.rotation.y = Math.PI - 0.58;
    bcBlock.castShadow = true;
    const fsBlockRear = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.105, 0.115)), fsMat);
    fsBlockRear.position.set(2.05, -0.68, -0.82);
    fsBlockRear.rotation.y = Math.PI - 0.58;
    fsBlockRear.castShadow = true;
    diorama.add(bcBlock, fsBlockRear);

    const revRightVase = new THREE.Mesh(vaseGeo, clayTerraMat);
    revRightVase.scale.set(0.95, 1.08, 0.95);
    revRightVase.position.set(1.62, -0.85, -0.88);
    diorama.add(revRightVase);

    // ════════════════════════════════════════════════════════════
    // 6. HERO CHUNKY OAK SLAB DESK, BRUSHED ALUMINUM LAPTOP & MUG
    // ════════════════════════════════════════════════════════════
    const deskGroup = new THREE.Group();
    deskGroup.position.set(0.28, -1.23, 0.52);
    deskGroup.rotation.y = 0.14;
    diorama.add(deskGroup);

    const deskTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.52, 0.088, 0.8)), oakMat);
    deskTop.position.y = 0.64;
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    deskGroup.add(deskTop);

    // Thick beveled slab panel legs
    [-0.6, 0.6].forEach((lx) => {
      const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.62, 0.68)), oakVertMat);
      leg.position.set(lx, 0.31, 0);
      leg.castShadow = true;
      leg.receiveShadow = true;
      deskGroup.add(leg);
    });

    // Brushed Aluminum Laptop
    const laptopGroup = new THREE.Group();
    laptopGroup.position.set(0.04, 0.695, -0.02);
    laptopGroup.rotation.y = -0.14;
    deskGroup.add(laptopGroup);

    const laptopBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.65, 0.024, 0.43)), aluminumMat);
    laptopBase.castShadow = true;
    laptopGroup.add(laptopBase);

    const kbTex = trackTex(createKeyboardTexture());
    const kbMesh = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.55, 0.22)),
      trackMat(new THREE.MeshStandardMaterial({ map: kbTex, roughness: 0.7 }))
    );
    kbMesh.rotation.x = -Math.PI / 2;
    kbMesh.position.set(0, 0.013, -0.04);
    laptopGroup.add(kbMesh);

    const trackpad = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.18, 0.11)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xb3ada5, roughness: 0.35, metalness: 0.65 }))
    );
    trackpad.rotation.x = -Math.PI / 2;
    trackpad.position.set(0, 0.013, 0.125);
    laptopGroup.add(trackpad);

    const screenPivot = new THREE.Group();
    screenPivot.position.set(0, 0.014, -0.215);
    screenPivot.rotation.x = -0.32;
    laptopGroup.add(screenPivot);

    const lid = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.65, 0.43, 0.02)), aluminumMat);
    lid.position.set(0, 0.215, 0);
    lid.castShadow = true;
    screenPivot.add(lid);

    const screenTexOn = trackTex(createCodeScreenTexture(true, name));
    const screenTexOff = trackTex(createCodeScreenTexture(false, name));
    const screenMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: screenTexOn,
        emissive: 0xffe4cc,
        emissiveMap: screenTexOn,
        emissiveIntensity: 0.45,
        roughness: 0.26,
      })
    );
    const screenMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.59, 0.37)), screenMat);
    screenMesh.position.set(0, 0.215, 0.012);
    screenPivot.add(screenMesh);

    // Matte Terracotta Coffee Mug + Dark Coffee Surface + Curved Handle + Steam
    const mug = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.062, 0.054, 0.125, 24)), clayTerraMat);
    mug.position.set(0.5, 0.745, 0.13);
    mug.castShadow = true;
    const coffeeTop = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.054, 20)), coffeeMat);
    coffeeTop.rotation.x = -Math.PI / 2;
    coffeeTop.position.set(0.5, 0.806, 0.13);
    const mugHandleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.558, 0.78, 0.13),
      new THREE.Vector3(0.608, 0.762, 0.13),
      new THREE.Vector3(0.608, 0.71, 0.13),
      new THREE.Vector3(0.558, 0.695, 0.13),
    ]);
    const mugHandle = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(mugHandleCurve, 14, 0.01, 8, false)),
      clayTerraMat
    );
    deskGroup.add(mug, coffeeTop, mugHandle);

    const steamWisps = [];
    const steamGeo = trackGeo(new THREE.SphereGeometry(0.022, 8, 8));
    const steamMat = trackMat(
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, depthWrite: false })
    );
    for (let s = 0; s < 3; s++) {
      const wisp = new THREE.Mesh(steamGeo, steamMat);
      wisp.position.set(0.5, 0.86 + s * 0.08, 0.13);
      deskGroup.add(wisp);
      steamWisps.push({ mesh: wisp, phase: s * 2.1 });
    }

    // Thick Ceramic Pen Cup + 3 Angled Pencils + Brass Ferrules
    const cup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.044, 0.12, 20)), clayTaupeMat);
    cup.position.set(-0.48, 0.74, -0.05);
    cup.castShadow = true;
    deskGroup.add(cup);

    const pencilGeo = trackGeo(new THREE.CylinderGeometry(0.0085, 0.0085, 0.175, 8));
    const ferruleGeo = trackGeo(new THREE.CylinderGeometry(0.009, 0.009, 0.018, 8));
    [
      { x: -0.49, z: -0.05, rz: 0.18, mat: darkIronMat },
      { x: -0.47, z: -0.04, rz: -0.14, mat: clayTerraMat },
      { x: -0.48, z: -0.06, rz: 0.05, mat: bookTaupeMat },
    ].forEach((p) => {
      const pg = new THREE.Group();
      pg.position.set(p.x, 0.82, p.z);
      pg.rotation.z = p.rz;
      const shaft = new THREE.Mesh(pencilGeo, p.mat);
      const ferrule = new THREE.Mesh(ferruleGeo, brassMat);
      ferrule.position.y = 0.074;
      pg.add(shaft, ferrule);
      deskGroup.add(pg);
    });

    const notebook = createBook(0.22, 0.024, 0.27, bookTerraMat);
    notebook.position.set(-0.33, 0.695, 0.2);
    notebook.rotation.y = 0.22;
    deskGroup.add(notebook);

    // ════════════════════════════════════════════════════════════
    // 7. 360° ROTATION + DRAG + TOUCH + RESIZE OBSERVER (UNCHANGED)
    // ════════════════════════════════════════════════════════════
    const state = {
      targetRotY: 0.24,
      rotY: 0.24,
      targetTiltX: 0.14,
      tiltX: 0.14,
      parallaxX: 0,
      parallaxY: 0,
      dragging: false,
      pointerId: null,
      lastX: 0,
      lastY: 0,
      lastInteractionTime: -999,
    };

    const dom = renderer.domElement;

    const onPointerDown = (e) => {
      state.dragging = true;
      state.pointerId = e.pointerId;
      state.lastX = e.clientX;
      state.lastY = e.clientY;
      state.lastInteractionTime = performance.now();
      dom.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e) => {
      if (state.dragging && e.pointerId === state.pointerId) {
        const dx = e.clientX - state.lastX;
        const dy = e.clientY - state.lastY;
        state.lastX = e.clientX;
        state.lastY = e.clientY;
        state.targetRotY += dx * 0.0085;
        state.targetTiltX = Math.max(-0.18, Math.min(0.36, state.targetTiltX + dy * 0.004));
        state.lastInteractionTime = performance.now();
      } else if (e.pointerType !== 'touch') {
        state.parallaxX = (e.clientX / window.innerWidth - 0.5) * 0.12;
        state.parallaxY = (e.clientY / window.innerHeight - 0.5) * 0.06;
      }
    };

    const onPointerUp = (e) => {
      if (state.pointerId === e.pointerId) {
        state.dragging = false;
        state.pointerId = null;
        state.lastInteractionTime = performance.now();
        dom.releasePointerCapture?.(e.pointerId);
      }
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      fitCameraToDiorama(camera, w, h);
      renderer.setSize(w, h);
    };

    const resizeObserver = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(handleResize)
      : null;
    resizeObserver?.observe(container);

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('resize', handleResize);

    // ── Animation Loop ──
    let rafId = 0;
    let lastNow = performance.now();
    let elapsed = 0;
    let tabVisible = !document.hidden;
    let cursorState = true;

    const onVisibilityChange = () => {
      tabVisible = !document.hidden;
      lastNow = performance.now();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    // Pre-allocated scratch math objects (zero GC inside render loop)
    const wallWorldQuat = new THREE.Quaternion();
    const wallFrontNormal = new THREE.Vector3();
    const toCamera = new THREE.Vector3();

    const animate = (now) => {
      rafId = requestAnimationFrame(animate);
      if (!tabVisible || !activeRef.current) {
        lastNow = now;
        return;
      }

      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;
      elapsed += dt;

      const reduced = mq.matches;

      if (!reduced && !state.dragging && now - state.lastInteractionTime > 2400) {
        state.targetRotY += (Math.PI * 2 * dt) / 75;
      }

      state.rotY += (state.targetRotY - state.rotY) * 0.085;
      state.tiltX += (state.targetTiltX - state.tiltX) * 0.085;

      diorama.rotation.y = state.rotY + state.parallaxX * 0.35;
      diorama.rotation.x = state.tiltX + state.parallaxY * 0.25;

      // Smoothly fade front portraitArchGroup out between ~75° and ~105° so rear arch is 100% open!
      archWallGroup.getWorldQuaternion(wallWorldQuat);
      wallFrontNormal.set(0, 0, 1).applyQuaternion(wallWorldQuat);
      toCamera.copy(camera.position).normalize();
      const facingDot = wallFrontNormal.dot(toCamera);
      const targetOpacity = THREE.MathUtils.clamp((facingDot + 0.18) / 0.44, 0, 1);
      portraitArchGroup.visible = targetOpacity > 0.01;
      for (let i = 0; i < fadeMaterials.length; i++) {
        fadeMaterials[i].opacity = targetOpacity;
      }

      if (!reduced) {
        plantSwayGroups.forEach((p, idx) => {
          p.group.rotation.z = Math.sin(elapsed * 1.15 + p.phase) * 0.028;
          p.group.rotation.x = Math.cos(elapsed * 0.9 + idx) * 0.02;
        });

        steamWisps.forEach((w) => {
          const cycle = (elapsed * 0.55 + w.phase) % 1;
          w.mesh.position.y = 0.84 + cycle * 0.26;
          w.mesh.position.x = 0.5 + Math.sin(elapsed * 2 + w.phase) * 0.02;
          w.mesh.scale.setScalar(0.7 + cycle * 0.7);
        });

        lampLight.intensity = 2.0 + Math.sin(elapsed * 2.1) * 0.14;

        const nextCursor = Math.floor(elapsed * 1.4) % 2 === 0;
        if (nextCursor !== cursorState) {
          cursorState = nextCursor;
          screenMat.map = cursorState ? screenTexOn : screenTexOff;
          screenMat.emissiveMap = screenMat.map;
        }
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, [profilePic, name]);

  if (fallback) {
    return (
      <div className="w-full h-full flex items-center justify-center p-8">
        <div className="glass-elevated p-8 text-center max-w-sm">
          <p className="font-serif italic text-xl text-[#2b221e]">Interactive 3D Workspace</p>
          <p className="text-xs text-[#5c4d44] mt-2">
            WebGL is unavailable on this browser, so the 3D diorama is replaced with this architectural card.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="w-full h-full cursor-grab active:cursor-grabbing select-none"
      style={{ touchAction: 'pan-y' }}
      aria-label="Interactive 360-degree 3D architectural developer workspace"
    />
  );
}
