import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  createHoneyOakTextures,
  createSoftShadowTexture,
} from './problemSolvingTextures.js';
import {
  createTactileSurfaceTextures,
  createVenetianPlasterWallTexture,
  createTravertineTileFloorTexture,
  createFloorShadeTexture,
  createBookPagesTexture,
  createChampagneSnitchTextures,
  createBrightFeatherTextures,
  createFourPointStarTexture,
  createBrassPlateTexture,
  createBrassPlateTextTexture,
  createYearLabelsTexture,
  createCredentialBoardTexture,
} from './educationTextures.js';

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const easeInOutCubic = (x) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);

/* ── Balanced Studio Environment (Real Brushed Antique Brass Reflections) ── */
function createStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#7C6650');

  const panels = [
    { pos: [0, 2, 7.5], rot: [0, 0, 0], scale: [14, 9, 1], color: '#FFF8EC', intensity: 1.4 },
    { pos: [-6, 5, 5], rot: [0.35, 0.55, 0], scale: [9, 7, 1], color: '#FFF1D6', intensity: 1.75 },
    { pos: [6, 2, 4.5], rot: [0.1, -0.6, 0], scale: [7, 6, 1], color: '#F2E1C8', intensity: 1.2 },
    { pos: [0, -4.5, 3], rot: [-Math.PI / 2, 0, 0], scale: [12, 5, 1], color: '#D4AC7D', intensity: 0.9 },
  ];
  const geos = [];
  const mats = [];
  panels.forEach((p) => {
    const g = new THREE.PlaneGeometry(p.scale[0], p.scale[1]);
    const c = new THREE.Color(p.color).multiplyScalar(p.intensity);
    const m = new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(...p.pos);
    mesh.rotation.set(...p.rot);
    envScene.add(mesh);
    geos.push(g);
    mats.push(m);
  });

  const envRT = pmrem.fromScene(envScene, 0.04);
  geos.forEach((g) => g.dispose());
  mats.forEach((m) => m.dispose());
  pmrem.dispose();
  return envRT;
}

/* ── Stadium-Shaped Beveled Dais Step ── */
function createStadiumStepGeo(width, depth, height) {
  const r = depth / 2;
  const hw = Math.max(0.05, width / 2 - r);
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -r);
  shape.lineTo(hw, -r);
  shape.absarc(hw, 0, r, -Math.PI / 2, Math.PI / 2, false);
  shape.lineTo(-hw, r);
  shape.absarc(-hw, 0, r, Math.PI / 2, (Math.PI * 3) / 2, false);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 3,
    curveSegments: 32,
  });
  geo.rotateX(Math.PI / 2);
  return geo;
}

/* ── Rounded Arch Frame Shape ── */
function createRoundedArchFrameGeo(outerW, outerH, outerR, holeW, holeH, holeR, depth, bevel = 0.02) {
  const hw = outerW / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(hw, outerH - outerR);
  shape.absarc(hw - outerR, outerH - outerR, outerR, 0, Math.PI / 2, false);
  shape.lineTo(-hw + outerR, outerH);
  shape.absarc(-hw + outerR, outerH - outerR, outerR, Math.PI / 2, Math.PI, false);
  shape.lineTo(-hw, 0);
  shape.closePath();

  const ihw = holeW / 2;
  const hole = new THREE.Path();
  hole.moveTo(-ihw, 0);
  hole.lineTo(-ihw, holeH - holeR);
  hole.absarc(-ihw + holeR, holeH - holeR, holeR, Math.PI, Math.PI / 2, true);
  hole.lineTo(ihw - holeR, holeH);
  hole.absarc(ihw - holeR, holeH - holeR, holeR, Math.PI / 2, 0, true);
  hole.lineTo(ihw, 0);
  hole.lineTo(-ihw, 0);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: bevel > 0 ? 3 : 0,
    curveSegments: 32,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

/* ── Forward Credential Board with TRUE Pierced Rounded-Arch Cutout ── */
function createPiercedBoardGeo(w, h, rCorner, archCenterX, archBottomY, archW, archH, depth) {
  const hw = w / 2;
  const hh = h / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + rCorner, -hh);
  shape.lineTo(hw - rCorner, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + rCorner);
  shape.lineTo(hw, hh - rCorner);
  shape.quadraticCurveTo(hw, hh, hw - rCorner, hh);
  shape.lineTo(-hw + rCorner, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - rCorner);
  shape.lineTo(-hw, -hh + rCorner);
  shape.quadraticCurveTo(-hw, -hh, -hw + rCorner, -hh);

  const ahw = archW / 2;
  const hole = new THREE.Path();
  hole.moveTo(archCenterX - ahw, archBottomY);
  hole.lineTo(archCenterX - ahw, archBottomY + archH - ahw);
  hole.absarc(archCenterX, archBottomY + archH - ahw, ahw, Math.PI, 0, true);
  hole.lineTo(archCenterX + ahw, archBottomY);
  hole.lineTo(archCenterX - ahw, archBottomY);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 36,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

/* ── Extruded 3D Leaf Geometry ── */
function createLeafGeo() {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.055, 0.02, 0.072, 0.09, 0, 0.16);
  s.bezierCurveTo(-0.072, 0.09, -0.055, 0.02, 0, 0);
  return new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: false, curveSegments: 8 });
}

/* ── Sculpted Curved Filigree Wing (5 Beveled Blades, Strictly Symmetrical & Niche-Fitted) ── */
function buildSnitchWing(side, spineMat, featherMat, regGeo) {
  const pivot = new THREE.Group();
  pivot.position.set(side * 0.21, 0.04, -0.015);

  const spineCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(side * 0.14, 0.20, -0.03),
    new THREE.Vector3(side * 0.28, 0.45, -0.075),
    new THREE.Vector3(side * 0.40, 0.72, -0.11),
  ]);
  pivot.add(
    new THREE.Mesh(regGeo(new THREE.TubeGeometry(spineCurve, 22, 0.015, 8, false)), spineMat)
  );

  const blades = [
    { len: 0.68, w: 0.088, angleZ: 1.08, zOff: -0.014, rotY: -0.08 },
    { len: 0.59, w: 0.079, angleZ: 0.90, zOff: -0.03, rotY: -0.13 },
    { len: 0.49, w: 0.070, angleZ: 0.72, zOff: -0.046, rotY: -0.18 },
    { len: 0.39, w: 0.062, angleZ: 0.54, zOff: -0.062, rotY: -0.23 },
    { len: 0.29, w: 0.054, angleZ: 0.36, zOff: -0.078, rotY: -0.28 },
  ].map((cfg, idx) => {
    const sh = new THREE.Shape();
    sh.moveTo(0, 0);
    sh.bezierCurveTo(side * cfg.len * 0.34, cfg.w * 1.05, side * cfg.len * 0.76, cfg.w * 0.68, side * cfg.len, 0.025);
    sh.bezierCurveTo(side * cfg.len * 0.68, -cfg.w * 0.42, side * cfg.len * 0.28, -cfg.w * 0.32, 0, 0);
    const geo = regGeo(
      new THREE.ExtrudeGeometry(sh, {
        depth: 0.008,
        bevelEnabled: true,
        bevelThickness: 0.004,
        bevelSize: 0.003,
        bevelSegments: 2,
        curveSegments: 16,
      })
    );
    geo.translate(0, 0, -0.004);
    const bg = new THREE.Group();
    const m = new THREE.Mesh(geo, featherMat);
    m.castShadow = true;
    bg.add(m);
    bg.position.set(side * (0.02 + idx * 0.015), 0.01 - idx * 0.012, cfg.zOff);
    bg.rotation.set(0, side * cfg.rotY, side * cfg.angleZ);
    bg.userData.baseRotZ = side * cfg.angleZ;
    bg.userData.phaseLag = idx * 0.065;
    pivot.add(bg);
    return bg;
  });

  return { pivot, blades };
}

export default function EducationDiorama3D({ edu, isInView = false }) {
  const mountRef = useRef(null);
  const inViewRef = useRef(isInView);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    inViewRef.current = isInView;
  }, [isInView]);

  useEffect(() => {
    if (!supportsWebGL()) {
      setFallback(true);
      return;
    }
    const container = mountRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 768;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#CBBBA8');

    const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 60);
    // Exact framing: cap/arch top lands at ~37.5% height (clean gap under subtitle), dais bottom at ~91.5%
    const baseCamPos = { x: 0, y: 0.92, z: 11.95 };
    const CAM_LOOK_Y = 0.64;
    const updateCamera = (w, h) => {
      const aspect = w / Math.max(1, h);
      const zScale = clamp((16 / 9) / aspect, 0.96, 1.38);
      camera.aspect = aspect;
      baseCamPos.z = 11.95 * zScale;
      camera.position.set(baseCamPos.x, baseCamPos.y, baseCamPos.z);
      camera.lookAt(0, CAM_LOOK_Y, 0);
      camera.updateProjectionMatrix();
    };
    updateCamera(width, height);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.35 : 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const envRT = createStudioEnvironment(renderer);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.85;

    const geometries = [];
    const materials = [];
    const textures = [];
    const regGeo = (g) => { geometries.push(g); return g; };
    const regMat = (m) => { materials.push(m); return m; };
    const regTex = (t) => { textures.push(t); return t; };

    // Compute exact rendered physical pixel width for a flat world plane facing camera
    const computePlanePxW = (worldW, worldZ) => {
      const dist = Math.max(2, baseCamPos.z - worldZ);
      const visH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * dist;
      const dpr = renderer.getPixelRatio();
      const viewH = Math.max(1, container.clientHeight || window.innerHeight);
      const cssPxPerUnit = viewH / visH;
      const oversample = dpr >= 1.5 ? 1.0 : 1.15;
      return Math.round(worldW * cssPxPerUnit * dpr * oversample);
    };

    /* ── Warm Sunlit Morning Studio Lighting + Back Wall + Travertine Floor ── */
    scene.add(new THREE.HemisphereLight('#FFF9EE', '#D1B99A', 1.02));

    const sunLight = new THREE.DirectionalLight('#FFF0D6', 1.5);
    sunLight.position.set(-6.0, 8.4, 7.2);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.radius = 7;
    sunLight.shadow.bias = -0.0006;
    sunLight.shadow.normalBias = 0.035;
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 28;
    sunLight.shadow.camera.left = -8;
    sunLight.shadow.camera.right = 8;
    sunLight.shadow.camera.top = 6;
    sunLight.shadow.camera.bottom = -4;
    scene.add(sunLight);

    /* ── Procedural PBR Textures & Exact Sampled Reference Materials ── */
    const wallPBR = createVenetianPlasterWallTexture(1536, 864);
    const floorPBR = createTravertineTileFloorTexture(1024);
    const floorShadeTex = regTex(createFloorShadeTexture(512, 128));
    const creamPBR = createTactileSurfaceTextures({
      baseRgb: [242, 232, 216], // exact dais crisp warm cream limestone (#EAE0CE)
      mottle: 7,
      grain: 4,
      repeat: 2.2,
      seed: 101,
      baseRoughness: 0.88,
    });
    const archCreamPBR = createTactileSurfaceTextures({
      baseRgb: [204, 194, 180], // exact neutral warm greige-stone rear arch frame (#CDBDAB)
      mottle: 8,
      grain: 4,
      repeat: 2.0,
      seed: 147,
      baseRoughness: 0.90,
    });
    const terraPBR = createTactileSurfaceTextures({
      baseRgb: [178, 95, 62], // exact deep rich matte terracotta clay (#C1784E / #B56B46)
      mottle: 17,
      grain: 8,
      repeat: 1.5,
      seed: 202,
      baseRoughness: 0.91,
    });
    const oakPBR = createHoneyOakTextures({
      baseHex: '#AD7E52', // richer warm fluted honey-oak slats matching reference
      grainHex: '#7A4A28',
      vertical: true,
      seed: 303,
    });
    const pagesTex = regTex(createBookPagesTexture());
    const snitchPBR = createChampagneSnitchTextures(512);
    const featherPBR = createBrightFeatherTextures(512);
    const starTex = regTex(createFourPointStarTexture(128));
    const shadowTex = regTex(createSoftShadowTexture(0.36));

    [
      wallPBR.map, wallPBR.bumpMap,
      floorPBR.map, floorPBR.bumpMap,
      creamPBR.map, creamPBR.bumpMap, creamPBR.roughnessMap,
      archCreamPBR.map, archCreamPBR.bumpMap, archCreamPBR.roughnessMap,
      terraPBR.map, terraPBR.bumpMap, terraPBR.roughnessMap,
      oakPBR.map, oakPBR.bumpMap, oakPBR.roughnessMap,
      snitchPBR.map, snitchPBR.bumpMap, snitchPBR.roughnessMap,
      featherPBR.map, featherPBR.bumpMap,
    ].forEach(regTex);

    const wallMat = regMat(
      new THREE.MeshStandardMaterial({
        map: wallPBR.map,
        roughness: 0.97,
      })
    );
    const daisMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: creamPBR.map,
        bumpMap: creamPBR.bumpMap,
        bumpScale: 0.01,
        roughness: 0.88,
      })
    );
    const archOuterMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: archCreamPBR.map,
        bumpMap: archCreamPBR.bumpMap,
        bumpScale: 0.008,
        roughness: 0.90,
      })
    );
    const ivoryBoardMat = regMat(
      new THREE.MeshStandardMaterial({
        color: '#F7F2E9',
        bumpMap: creamPBR.bumpMap,
        bumpScale: 0.004,
        roughness: 0.88,
      })
    );
    const boardInnerLipMat = regMat(
      new THREE.MeshStandardMaterial({
        color: '#D4B896',
        roughness: 0.86,
      })
    );
    const terraMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: terraPBR.map,
        bumpMap: terraPBR.bumpMap,
        bumpScale: 0.022,
        roughnessMap: terraPBR.roughnessMap,
        roughness: 0.90,
      })
    );
    const oakMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: oakPBR.map,
        bumpMap: oakPBR.bumpMap,
        bumpScale: 0.015,
        roughnessMap: oakPBR.roughnessMap,
        roughness: 0.62,
        metalness: 0.04,
      })
    );
    const brassMat = regMat(
      new THREE.MeshStandardMaterial({ color: '#CFAE79', metalness: 0.84, roughness: 0.29 })
    );
    const hatMat = regMat(
      new THREE.MeshStandardMaterial({ color: '#221E19', roughness: 0.88, metalness: 0.02 })
    );
    const tasselMat = regMat(
      new THREE.MeshStandardMaterial({ color: '#B66A46', roughness: 0.72 })
    );
    const pagesMat = regMat(new THREE.MeshStandardMaterial({ map: pagesTex, roughness: 0.9 }));
    const leafDarkMat = regMat(
      new THREE.MeshStandardMaterial({ color: '#4B5F32', roughness: 0.78, side: THREE.DoubleSide })
    );
    const leafLightMat = regMat(
      new THREE.MeshStandardMaterial({ color: '#6F804E', roughness: 0.76, side: THREE.DoubleSide })
    );
    const succMat = regMat(new THREE.MeshStandardMaterial({ color: '#647649', roughness: 0.74 }));
    const soilMat = regMat(new THREE.MeshStandardMaterial({ color: '#453123', roughness: 0.96 }));
    const budVaseMat = regMat(
      new THREE.MeshStandardMaterial({
        color: '#E4D6BE',
        roughness: 0.84,
      })
    );
    const potCreamMat = regMat(
      new THREE.MeshStandardMaterial({
        color: '#DDD0BD',
        roughness: 0.88,
      })
    );
    const potTerraMat = regMat(
      new THREE.MeshStandardMaterial({
        color: '#9E5434',
        roughness: 0.88,
      })
    );
    const pedestalMat = regMat(
      new THREE.MeshStandardMaterial({
        color: '#DECBB2',
        roughness: 0.88,
      })
    );
    const nicheRimMat = regMat(
      new THREE.MeshStandardMaterial({
        color: '#DDD3C4',
        roughness: 0.88,
      })
    );
    const contactMat = regMat(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
      })
    );

    const FLOOR_Y = -2.02;

    // Full-bleed Venetian plaster sunlit studio back wall & seamless honed travertine tile floor
    const backWall = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(24, 14)), wallMat);
    backWall.position.set(0, 2.2, -1.65);
    backWall.receiveShadow = true;
    scene.add(backWall);

    const floorMesh = new THREE.Mesh(
      regGeo(new THREE.PlaneGeometry(36, 28)),
      regMat(
        new THREE.MeshStandardMaterial({
          map: floorPBR.map,
          bumpMap: floorPBR.bumpMap,
          bumpScale: 0.006,
          roughness: 0.85,
        })
      )
    );
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.set(0, FLOOR_Y, 6.0);
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    // Subtle sunlit-left (#E3DAC8) → warm stone-shaded right (#C5AB96) wash on floor
    const floorShadePlane = new THREE.Mesh(
      regGeo(new THREE.PlaneGeometry(24, 16)),
      regMat(
        new THREE.MeshBasicMaterial({
          map: floorShadeTex,
          transparent: true,
          depthWrite: false,
        })
      )
    );
    floorShadePlane.rotation.x = -Math.PI / 2;
    floorShadePlane.position.set(0.4, FLOOR_Y + 0.002, 2.0);
    scene.add(floorShadePlane);

    // Subtle right-side soft ambient shadow behind diorama for gentle depth
    const wallEdgeAO = new THREE.Mesh(
      regGeo(new THREE.PlaneGeometry(12.2, 4.4)),
      regMat(
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          opacity: 0.09,
          depthWrite: false,
        })
      )
    );
    wallEdgeAO.position.set(0.6, FLOOR_Y + 2.05, -1.62);
    scene.add(wallEdgeAO);

    const diorama = new THREE.Group();
    scene.add(diorama);

    /* ── 1. Stepped 3-Tier Cream Limewash Dais (Generous Width for Clear Pot & Vase Grounding) ── */
    const steps = [
      { w: 9.0, d: 2.75, h: 0.14 },
      { w: 8.42, d: 2.36, h: 0.14 },
      { w: 7.86, d: 2.02, h: 0.14 },
    ];
    let accumY = FLOOR_Y;
    steps.forEach((s) => {
      const mesh = new THREE.Mesh(regGeo(createStadiumStepGeo(s.w, s.d, s.h)), daisMat);
      mesh.position.set(0, accumY + s.h, 0.08);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      diorama.add(mesh);
      accumY += s.h;
    });
    const DAIS_TOP_Y = accumY; // -1.53

    const daisAO = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(10.8, 3.8)), contactMat);
    daisAO.rotation.x = -Math.PI / 2;
    daisAO.position.set(0, FLOOR_Y + 0.005, 0.08);
    diorama.add(daisAO);

    /* ── 2. Left Wing — Matte Terracotta Year-Tracker Pillar ── */
    const PILLAR_X = -2.35;
    const PILLAR_Z = 0.12;
    const PILLAR_W = 1.75;
    const PILLAR_H = 2.48;
    const PILLAR_D = 0.96;
    const PILLAR_TOP_Y = DAIS_TOP_Y + PILLAR_H; // exact flat top y coordinate

    const pillar = new THREE.Mesh(
      regGeo(new RoundedBoxGeometry(PILLAR_W, PILLAR_H, PILLAR_D, 6, 0.1)),
      terraMat
    );
    pillar.position.set(PILLAR_X, DAIS_TOP_Y + PILLAR_H / 2, PILLAR_Z);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    diorama.add(pillar);

    const pillarAO = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(2.35, 1.45)), contactMat);
    pillarAO.rotation.x = -Math.PI / 2;
    pillarAO.position.set(PILLAR_X + 0.08, DAIS_TOP_Y + 0.006, PILLAR_Z);
    diorama.add(pillarAO);

    // Pure Brushed Antique-Brass Nameplate bar + razor-sharp flat front decal ("2025–2029")
    const plateZFront = PILLAR_Z + PILLAR_D / 2;
    const plateTex = regTex(createBrassPlateTexture());
    const plateMesh = new THREE.Mesh(
      regGeo(new RoundedBoxGeometry(1.1, 0.32, 0.04, 2, 0.012)),
      regMat(
        new THREE.MeshStandardMaterial({
          color: '#ECD4A8',
          map: plateTex,
          metalness: 0.72,
          roughness: 0.34,
        })
      )
    );
    plateMesh.position.set(PILLAR_X, PILLAR_TOP_Y - 0.38, plateZFront + 0.006);
    plateMesh.castShadow = true;
    diorama.add(plateMesh);

    const PLATE_LABEL_W = 1.06;
    const PLATE_LABEL_H = 0.28;
    let lastPlatePxW = computePlanePxW(PLATE_LABEL_W, plateZFront + 0.029);
    let plateLabelTex = createBrassPlateTextTexture(edu?.range || '2025–2029', lastPlatePxW);
    const plateLabelMat = regMat(
      new THREE.MeshBasicMaterial({
        map: plateLabelTex,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    const plateLabelMesh = new THREE.Mesh(
      regGeo(new THREE.PlaneGeometry(PLATE_LABEL_W, PLATE_LABEL_H)),
      plateLabelMat
    );
    plateLabelMesh.position.set(PILLAR_X, PILLAR_TOP_Y - 0.38, plateZFront + 0.029);
    plateLabelMesh.renderOrder = 3;
    diorama.add(plateLabelMesh);

    const rivetGeo = regGeo(new THREE.SphereGeometry(0.015, 10, 10));
    [[-0.49, 0.11], [0.49, 0.11], [-0.49, -0.11], [0.49, -0.11]].forEach(([rx, ry]) => {
      const rv = new THREE.Mesh(rivetGeo, brassMat);
      rv.position.set(PILLAR_X + rx, PILLAR_TOP_Y - 0.38 + ry, PILLAR_Z + PILLAR_D / 2 + 0.026);
      diorama.add(rv);
    });

    // Vertical brass timeline spine + Yr 1..4 studs
    const spineTop = PILLAR_TOP_Y - 0.78;
    const spineBot = DAIS_TOP_Y + 0.35;
    const spineLen = spineTop - spineBot;
    const spineRod = new THREE.Mesh(
      regGeo(new THREE.CylinderGeometry(0.016, 0.016, spineLen, 12)),
      brassMat
    );
    spineRod.position.set(PILLAR_X - 0.16, (spineTop + spineBot) / 2, PILLAR_Z + PILLAR_D / 2 + 0.015);
    diorama.add(spineRod);

    const studGeo = regGeo(new THREE.SphereGeometry(0.048, 16, 16));
    let yr2Halo = null;
    for (let i = 0; i < 4; i++) {
      const sy = spineTop - (i / 3) * spineLen;
      const isAct = i === (edu?.activeYearIndex ?? 1);
      const stud = new THREE.Mesh(
        studGeo,
        isAct
          ? regMat(
              new THREE.MeshStandardMaterial({
                color: '#E58E58',
                emissive: '#E07B46',
                emissiveIntensity: 0.45,
                roughness: 0.35,
              })
            )
          : brassMat
      );
      stud.position.set(PILLAR_X - 0.16, sy, PILLAR_Z + PILLAR_D / 2 + 0.022);
      stud.scale.set(isAct ? 1.25 : 0.95, isAct ? 1.25 : 0.95, 0.55);
      diorama.add(stud);
      if (isAct) {
        yr2Halo = new THREE.Mesh(
          regGeo(new THREE.TorusGeometry(0.088, 0.022, 12, 28)),
          regMat(
            new THREE.MeshStandardMaterial({
              color: '#FFF9F0',
              emissive: '#FFD9A8',
              emissiveIntensity: 0.65,
              roughness: 0.25,
            })
          )
        );
        yr2Halo.position.set(PILLAR_X - 0.16, sy, PILLAR_Z + PILLAR_D / 2 + 0.022);
        diorama.add(yr2Halo);
      }
    }

    const yrPlaneW = 0.62;
    const yrPlaneH = spineLen + 0.42;
    const yrPlaneZ = PILLAR_Z + PILLAR_D / 2 + 0.025;
    let lastYrPxW = computePlanePxW(yrPlaneW, yrPlaneZ);
    let yrLabelsTex = createYearLabelsTexture(
      edu?.years,
      edu?.activeYearIndex,
      yrPlaneW,
      yrPlaneH,
      spineLen,
      lastYrPxW
    );
    const yrLabelsMat = regMat(
      new THREE.MeshBasicMaterial({
        map: yrLabelsTex,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    const yrLabelsMesh = new THREE.Mesh(
      regGeo(new THREE.PlaneGeometry(yrPlaneW, yrPlaneH)),
      yrLabelsMat
    );
    yrLabelsMesh.position.set(PILLAR_X + 0.24, (spineTop + spineBot) / 2, yrPlaneZ);
    yrLabelsMesh.renderOrder = 3;
    diorama.add(yrLabelsMesh);

    /* ── 3. REAL 3D Hardcover Books + Diploma Scroll (Seated MATHEMTICALLY FLUSH at y = PILLAR_TOP_Y!) ── */
    const booksGroup = new THREE.Group();
    booksGroup.position.set(PILLAR_X + 0.16, PILLAR_TOP_Y, PILLAR_Z + 0.04);
    diorama.add(booksGroup);

    const bookColors = ['#B06A48', '#78947E', '#BDA17D'];
    const bookRotY = [-0.08, 0.06, -0.02];
    const bookH = 0.118;
    bookColors.forEach((col, bi) => {
      const bg = new THREE.Group();
      const bw = 0.96 - bi * 0.06;
      const bd = 0.68 - bi * 0.04;
      bg.position.set(0, bi * bookH, 0);
      bg.rotation.y = bookRotY[bi];

      const coverMat = regMat(new THREE.MeshStandardMaterial({ color: col, roughness: 0.84 }));
      const bGeo = regGeo(new RoundedBoxGeometry(bw, 0.018, bd, 2, 0.005));
      const botC = new THREE.Mesh(bGeo, coverMat);
      botC.position.y = 0.009;
      botC.castShadow = true;
      botC.receiveShadow = true;
      bg.add(botC);

      const topC = new THREE.Mesh(bGeo, coverMat);
      topC.position.y = bookH - 0.009;
      topC.castShadow = true;
      topC.receiveShadow = true;
      bg.add(topC);

      const spine = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(bookH / 2, bookH / 2, bd, 14)), coverMat);
      spine.rotation.x = Math.PI / 2;
      spine.position.set(-bw / 2 + 0.01, bookH / 2, 0);
      spine.castShadow = true;
      bg.add(spine);

      const pages = new THREE.Mesh(
        regGeo(new THREE.BoxGeometry(bw - 0.045, bookH - 0.036, bd - 0.04)),
        pagesMat
      );
      pages.position.set(0.015, bookH / 2, 0);
      bg.add(pages);

      booksGroup.add(bg);
    });

    // Rolled parchment diploma scroll seated FLUSH on top of pillar clearly in front of books
    const diploma = new THREE.Group();
    diploma.position.set(0.24, 0.06, 0.45);
    diploma.rotation.set(0, -0.14, Math.PI / 2);
    const scrollCyl = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.06, 0.06, 0.68, 22)), pagesMat);
    scrollCyl.castShadow = true;
    scrollCyl.receiveShadow = true;
    diploma.add(scrollCyl);
    diploma.add(new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.064, 0.064, 0.06, 22)), tasselMat));
    [-1, 1].forEach((ts) => {
      const tail = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.028, 0.14, 0.008)), tasselMat);
      tail.position.set(0.038, -0.07, ts * 0.032);
      tail.rotation.set(ts * 0.32, 0, 0.42);
      diploma.add(tail);
    });
    booksGroup.add(diploma);

    /* ── 4. REAL 3D Graduation Cap + Live Pendulum Tassel (Seated FLUSH on Top Book!) ── */
    const HAT_REST_Y = PILLAR_TOP_Y + 3 * bookH;
    const hatGroup = new THREE.Group();
    hatGroup.position.set(PILLAR_X + 0.16, HAT_REST_Y, PILLAR_Z + 0.04);
    diorama.add(hatGroup);

    const skullcap = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.27, 0.3, 0.17, 28)), hatMat);
    skullcap.position.y = 0.085;
    skullcap.castShadow = true;
    skullcap.receiveShadow = true;
    hatGroup.add(skullcap);

    const boardTilt = new THREE.Group();
    boardTilt.position.y = 0.17;
    boardTilt.rotation.set(0.03, 0.32, -0.02);
    hatGroup.add(boardTilt);

    const mortarboard = new THREE.Mesh(
      regGeo(new RoundedBoxGeometry(0.92, 0.034, 0.92, 2, 0.01)),
      hatMat
    );
    mortarboard.castShadow = true;
    boardTilt.add(mortarboard);

    const btn = new THREE.Mesh(regGeo(new THREE.SphereGeometry(0.026, 12, 12)), hatMat);
    btn.position.y = 0.022;
    boardTilt.add(btn);

    const tasselPivot = new THREE.Group();
    tasselPivot.position.set(0, 0.022, 0);
    boardTilt.add(tasselPivot);
    const cordCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.24, 0.005, 0.12),
      new THREE.Vector3(0.45, -0.01, 0.22),
      new THREE.Vector3(0.47, -0.14, 0.23),
    ]);
    tasselPivot.add(new THREE.Mesh(regGeo(new THREE.TubeGeometry(cordCurve, 16, 0.011, 6, false)), tasselMat));
    const knot = new THREE.Mesh(regGeo(new THREE.SphereGeometry(0.024, 10, 10)), tasselMat);
    knot.position.set(0.47, -0.15, 0.23);
    tasselPivot.add(knot);
    const fringe = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.016, 0.044, 0.14, 14)), tasselMat);
    fringe.position.set(0.47, -0.225, 0.23);
    fringe.castShadow = true;
    tasselPivot.add(fringe);

    // Hitbox covering books + hat (ONLY hat lifts smoothly on hover; books stay grounded!)
    const hatBooksHit = new THREE.Mesh(
      regGeo(new THREE.BoxGeometry(1.25, 0.85, 1.1)),
      regMat(new THREE.MeshBasicMaterial({ visible: false }))
    );
    hatBooksHit.position.set(PILLAR_X + 0.16, PILLAR_TOP_Y + 0.36, PILLAR_Z + 0.05);
    hatBooksHit.userData.hoverTag = 'hat';
    diorama.add(hatBooksHit);

    /* ── 5. Real 3D Potted Botanicals (Seated Flush on Surfaces!) ── */
    const leafGeo = regGeo(createLeafGeo());
    const vineGroups = [];

    // Top-left pillar pothos — positioned forward-left so cascading vines clear the terracotta face cleanly
    const pothosGroup = new THREE.Group();
    pothosGroup.position.set(PILLAR_X - 0.68, PILLAR_TOP_Y, PILLAR_Z + 0.30);
    diorama.add(pothosGroup);

    const pPot = new THREE.Mesh(
      regGeo(
        new THREE.LatheGeometry(
          [
            new THREE.Vector2(0, 0),
            new THREE.Vector2(0.115, 0),
            new THREE.Vector2(0.155, 0.24),
            new THREE.Vector2(0.165, 0.26),
            new THREE.Vector2(0.135, 0.26),
          ],
          20
        )
      ),
      potCreamMat
    );
    pPot.castShadow = true;
    pPot.receiveShadow = true;
    pothosGroup.add(pPot);
    const pSoil = new THREE.Mesh(regGeo(new THREE.CircleGeometry(0.135, 16)), soilMat);
    pSoil.rotation.x = -Math.PI / 2;
    pSoil.position.y = 0.235;
    pothosGroup.add(pSoil);

    // Lush crown leaves around pot rim
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const cl = new THREE.Mesh(leafGeo, i % 2 === 0 ? leafLightMat : leafDarkMat);
      cl.position.set(Math.cos(a) * 0.08, 0.26, Math.sin(a) * 0.08);
      cl.rotation.set(Math.PI * 0.38, a, Math.sin(a) * 0.45);
      cl.scale.setScalar(0.95);
      cl.castShadow = true;
      pothosGroup.add(cl);
    }

    // Trailing vines cascading cleanly outside the left face & front corner of pillar (ZERO clipping!)
    [
      { dx: -0.10, dz: 0.16, outX: -0.28, len: 1.25, n: 8 },
      { dx: -0.02, dz: 0.22, outX: -0.18, len: 1.02, n: 7 },
      { dx: -0.14, dz: 0.08, outX: -0.36, len: 0.88, n: 6 },
      { dx: 0.04, dz: 0.24, outX: -0.06, len: 0.70, n: 5 },
    ].forEach((st, si) => {
      const vg = new THREE.Group();
      vg.position.set(st.dx, 0.24, st.dz);
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(st.outX * 0.65, -st.len * 0.24, 0.14),
        new THREE.Vector3(st.outX * 0.92, -st.len * 0.62, 0.12),
        new THREE.Vector3(st.outX * 1.05, -st.len, 0.08),
      ]);
      vg.add(new THREE.Mesh(regGeo(new THREE.TubeGeometry(curve, 14, 0.009, 5, false)), leafDarkMat));
      for (let i = 0; i < st.n; i++) {
        const pt = curve.getPoint((i + 0.5) / st.n);
        const lf = new THREE.Mesh(leafGeo, (i + si) % 2 === 0 ? leafLightMat : leafDarkMat);
        lf.position.set(pt.x + (i % 2 === 0 ? 0.035 : -0.035), pt.y, pt.z + 0.025);
        lf.rotation.set(Math.PI * 0.62, i % 2 === 0 ? 0.48 : -0.48, i % 2 === 0 ? -0.42 : 0.42);
        lf.scale.setScalar(1.05);
        lf.castShadow = true;
        vg.add(lf);
      }
      pothosGroup.add(vg);
      vineGroups.push({ g: vg, phase: si * 1.1 });
    });

    // Bottom-left dais succulent (clear of pillar left edge)
    const succGroup = new THREE.Group();
    succGroup.position.set(-3.55, DAIS_TOP_Y, 0.36);
    diorama.add(succGroup);
    const sPot = new THREE.Mesh(
      regGeo(
        new THREE.LatheGeometry(
          [
            new THREE.Vector2(0, 0),
            new THREE.Vector2(0.11, 0),
            new THREE.Vector2(0.155, 0.25),
            new THREE.Vector2(0.17, 0.27),
            new THREE.Vector2(0.17, 0.31),
            new THREE.Vector2(0.145, 0.31),
          ],
          22
        )
      ),
      potTerraMat
    );
    sPot.castShadow = true;
    sPot.receiveShadow = true;
    succGroup.add(sPot);
    const succAO = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(0.46, 0.46)), contactMat);
    succAO.rotation.x = -Math.PI / 2;
    succAO.position.set(0.03, 0.005, 0);
    succGroup.add(succAO);
    const sSoil = new THREE.Mesh(regGeo(new THREE.CircleGeometry(0.14, 16)), soilMat);
    sSoil.rotation.x = -Math.PI / 2;
    sSoil.position.y = 0.28;
    succGroup.add(sSoil);
    const petalGeo = regGeo(new THREE.ConeGeometry(0.044, 0.22, 6));
    petalGeo.scale(1, 1, 0.42);
    [
      { n: 10, r: 0.09, y: 0.34, tilt: 0.72, s: 1.0 },
      { n: 7, r: 0.055, y: 0.365, tilt: 0.46, s: 0.85 },
      { n: 5, r: 0.022, y: 0.385, tilt: 0.22, s: 0.7 },
    ].forEach((tr, ti) => {
      for (let i = 0; i < tr.n; i++) {
        const a = (i / tr.n) * Math.PI * 2 + ti * 0.42;
        const p = new THREE.Mesh(petalGeo, succMat);
        p.position.set(Math.cos(a) * tr.r, tr.y, Math.sin(a) * tr.r);
        p.rotation.set(Math.sin(a) * tr.tilt, -a, -Math.cos(a) * tr.tilt);
        p.scale.setScalar(tr.s);
        p.castShadow = true;
        succGroup.add(p);
      }
    });

    // Bottom-right dais cream stoneware bud vase + sage sprigs (seated cleanly right of board frame)
    const vaseGroup = new THREE.Group();
    vaseGroup.position.set(3.66, DAIS_TOP_Y, 0.40);
    diorama.add(vaseGroup);
    const vase = new THREE.Mesh(
      regGeo(
        new THREE.LatheGeometry(
          [
            new THREE.Vector2(0, 0),
            new THREE.Vector2(0.085, 0),
            new THREE.Vector2(0.165, 0.16),
            new THREE.Vector2(0.14, 0.27),
            new THREE.Vector2(0.075, 0.38),
            new THREE.Vector2(0.065, 0.43),
            new THREE.Vector2(0.078, 0.46),
          ],
          26
        )
      ),
      budVaseMat
    );
    vase.castShadow = true;
    vase.receiveShadow = true;
    vaseGroup.add(vase);
    const vaseAO = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(0.52, 0.52)), contactMat);
    vaseAO.rotation.x = -Math.PI / 2;
    vaseAO.position.set(0.04, 0.005, 0);
    vaseGroup.add(vaseAO);

    const sprigGroup = new THREE.Group();
    sprigGroup.position.set(0, 0.42, 0);
    vaseGroup.add(sprigGroup);
    [
      { dx: -0.09, dy: 0.44, n: 5 },
      { dx: 0.01, dy: 0.54, n: 5 },
      { dx: 0.1, dy: 0.4, n: 4 },
    ].forEach((sp, si) => {
      const c = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(sp.dx * 0.5, sp.dy * 0.5, 0.02),
        new THREE.Vector3(sp.dx, sp.dy, -0.01),
      ]);
      sprigGroup.add(new THREE.Mesh(regGeo(new THREE.TubeGeometry(c, 8, 0.007, 5, false)), leafDarkMat));
      for (let i = 1; i <= sp.n; i++) {
        const pt = c.getPoint(i / (sp.n + 0.2));
        const lf = new THREE.Mesh(leafGeo, (i + si) % 2 === 0 ? leafLightMat : leafDarkMat);
        lf.position.copy(pt);
        lf.rotation.set(-0.3, i % 2 === 0 ? 0.6 : -0.6, i % 2 === 0 ? -0.7 : 0.7);
        lf.scale.setScalar(0.82);
        lf.castShadow = true;
        sprigGroup.add(lf);
      }
    });

    /* ── 6. Rear Fluted Honey-Oak Arch Backing (42 Instanced Slats) ── */
    const ARCH_X = 1.15;
    const ARCH_Z = -0.38;
    const archFrame = new THREE.Mesh(
      regGeo(createRoundedArchFrameGeo(4.38, 3.04, 0.42, 3.94, 2.84, 0.32, 0.28, 0.025)),
      archOuterMat
    );
    archFrame.position.set(ARCH_X, DAIS_TOP_Y, ARCH_Z);
    archFrame.castShadow = true;
    archFrame.receiveShadow = true;
    diorama.add(archFrame);

    // Soft warm recessed linear glow illuminating the upper curve of the fluted oak arch
    const archGlow = new THREE.PointLight('#FFECD0', 5.2, 5.2, 1.8);
    archGlow.position.set(ARCH_X, DAIS_TOP_Y + 2.66, ARCH_Z + 0.08);
    diorama.add(archGlow);

    const backSlatGeo = regGeo(new THREE.CylinderGeometry(0.036, 0.036, 2.82, 10));
    const backSlats = new THREE.InstancedMesh(backSlatGeo, oakMat, 42);
    backSlats.receiveShadow = true;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 42; i++) {
      const f = (i / 41) * 2 - 1;
      dummy.position.set(ARCH_X + f * 1.9, DAIS_TOP_Y + 1.41, ARCH_Z - 0.06);
      dummy.updateMatrix();
      backSlats.setMatrixAt(i, dummy.matrix);
    }
    backSlats.instanceMatrix.needsUpdate = true;
    diorama.add(backSlats);

    /* ── 7. Forward Ivory Credential Board with TRUE Pierced Arch Hole ── */
    const BOARD_X = 1.05;
    const BOARD_Y = DAIS_TOP_Y + 0.18 + 1.22;
    const BOARD_Z = 0.28;
    const BOARD_W = 4.68;
    const BOARD_H = 2.44;
    const BOARD_D = 0.22;
    const NICHE_LOCAL_X = 1.46;
    const NICHE_W = 1.18;
    const NICHE_H = 1.88;
    const NICHE_BOT_Y = -0.92;

    const boardMesh = new THREE.Mesh(
      regGeo(createPiercedBoardGeo(BOARD_W, BOARD_H, 0.06, NICHE_LOCAL_X, NICHE_BOT_Y, NICHE_W, NICHE_H, BOARD_D)),
      ivoryBoardMat
    );
    boardMesh.position.set(BOARD_X, BOARD_Y, BOARD_Z);
    boardMesh.castShadow = true;
    boardMesh.receiveShadow = true;
    diorama.add(boardMesh);

    const trimT = 0.085;
    const trimD = BOARD_D + 0.05;
    const tbGeo = regGeo(new RoundedBoxGeometry(BOARD_W + trimT * 2, trimT, trimD, 2, 0.015));
    const stGeo = regGeo(new RoundedBoxGeometry(trimT, BOARD_H, trimD, 2, 0.015));
    [1, -1].forEach((s) => {
      const tb = new THREE.Mesh(tbGeo, oakMat);
      tb.position.set(BOARD_X, BOARD_Y + s * (BOARD_H / 2 + trimT / 2 - 0.01), BOARD_Z);
      tb.castShadow = true;
      diorama.add(tb);
      const st = new THREE.Mesh(stGeo, oakMat);
      st.position.set(BOARD_X + s * (BOARD_W / 2 + trimT / 2 - 0.01), BOARD_Y, BOARD_Z);
      st.castShadow = true;
      diorama.add(st);
    });

    // Thin crisp ivory inner bevel lip framing the credential board inside the oak picture frame
    const lipT = 0.04;
    const lipD = BOARD_D + 0.025;
    const ltbGeo = regGeo(new RoundedBoxGeometry(BOARD_W, lipT, lipD, 1, 0.008));
    const lstGeo = regGeo(new RoundedBoxGeometry(lipT, BOARD_H, lipD, 1, 0.008));
    [1, -1].forEach((s) => {
      const ltb = new THREE.Mesh(ltbGeo, boardInnerLipMat);
      ltb.position.set(BOARD_X, BOARD_Y + s * (BOARD_H / 2 - lipT / 2 + 0.006), BOARD_Z + 0.006);
      diorama.add(ltb);
      const lst = new THREE.Mesh(lstGeo, boardInnerLipMat);
      lst.position.set(BOARD_X + s * (BOARD_W / 2 - lipT / 2 + 0.006), BOARD_Y, BOARD_Z + 0.006);
      diorama.add(lst);
    });

    const NICHE_WORLD_X = BOARD_X + NICHE_LOCAL_X;
    const NICHE_WORLD_BOT_Y = BOARD_Y + NICHE_BOT_Y;
    const archRim = new THREE.Mesh(
      regGeo(
        createRoundedArchFrameGeo(
          NICHE_W + 0.16, NICHE_H + 0.08, (NICHE_W + 0.16) / 2,
          NICHE_W, NICHE_H, NICHE_W / 2, BOARD_D + 0.05, 0.018
        )
      ),
      nicheRimMat
    );
    archRim.position.set(NICHE_WORLD_X, NICHE_WORLD_BOT_Y, BOARD_Z);
    archRim.castShadow = true;
    archRim.receiveShadow = true;
    diorama.add(archRim);

    const nicheSlatGeo = regGeo(new THREE.CylinderGeometry(0.044, 0.044, NICHE_H + 0.12, 10));
    for (let i = 0; i < 16; i++) {
      const f = (i / 15) * 2 - 1;
      const slat = new THREE.Mesh(nicheSlatGeo, oakMat);
      slat.position.set(
        NICHE_WORLD_X + f * (NICHE_W * 0.48),
        NICHE_WORLD_BOT_Y + NICHE_H / 2,
        -0.24 + Math.pow(Math.abs(f), 2.1) * 0.36
      );
      slat.receiveShadow = true;
      diorama.add(slat);
    }

    const nicheFloor = new THREE.Mesh(regGeo(new THREE.BoxGeometry(NICHE_W + 0.1, 0.08, 0.65)), ivoryBoardMat);
    nicheFloor.position.set(NICHE_WORLD_X, NICHE_WORLD_BOT_Y - 0.02, BOARD_Z - 0.18);
    nicheFloor.receiveShadow = true;
    diorama.add(nicheFloor);

    const ped = new THREE.Mesh(
      regGeo(
        new THREE.LatheGeometry(
          [
            new THREE.Vector2(0, 0),
            new THREE.Vector2(0.36, 0),
            new THREE.Vector2(0.36, 0.13),
            new THREE.Vector2(0.33, 0.155),
            new THREE.Vector2(0, 0.155),
          ],
          36
        )
      ),
      pedestalMat
    );
    ped.position.set(NICHE_WORLD_X, NICHE_WORLD_BOT_Y + 0.02, 0.08);
    ped.castShadow = true;
    ped.receiveShadow = true;
    diorama.add(ped);

    const nicheSpot = new THREE.SpotLight('#FFE6BC', 16, 5, 0.55, 0.65, 1.5);
    nicheSpot.position.set(NICHE_WORLD_X, NICHE_WORLD_BOT_Y + NICHE_H - 0.12, 0.24);
    nicheSpot.target.position.set(NICHE_WORLD_X, NICHE_WORLD_BOT_Y + 0.55, -0.2);
    nicheSpot.castShadow = true;
    nicheSpot.shadow.mapSize.set(1024, 1024);
    nicheSpot.shadow.bias = -0.0004;
    diorama.add(nicheSpot);
    diorama.add(nicheSpot.target);

    // Razor-sharp mipmap-free Board Typography Plane matched to physical viewport pixels
    const TEXT_PLANE_W = 2.98;
    const TEXT_PLANE_H = 2.1;
    const TEXT_PLANE_Z = BOARD_Z + BOARD_D / 2 + 0.024;
    let lastBoardPxW = computePlanePxW(TEXT_PLANE_W, TEXT_PLANE_Z);
    let boardTex = createCredentialBoardTexture({
      title: edu?.title,
      institution: edu?.institution,
      rows: edu?.rows || [],
      targetPxW: lastBoardPxW,
    });
    const textPlaneMat = regMat(
      new THREE.MeshBasicMaterial({
        map: boardTex,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    const textPlane = new THREE.Mesh(
      regGeo(new THREE.PlaneGeometry(TEXT_PLANE_W, TEXT_PLANE_H)),
      textPlaneMat
    );
    textPlane.position.set(0.28, BOARD_Y + 0.02, TEXT_PLANE_Z);
    textPlane.renderOrder = 3;
    diorama.add(textPlane);

    /* ── 8. Jewel-Grade Antique-Brass 3D Golden Snitch (Exact Existing Colors, Scaled to Fit Niche!) ── */
    const SNITCH_SCALE = 0.72;
    const HOVER_POS = new THREE.Vector3(NICHE_WORLD_X, NICHE_WORLD_BOT_Y + 0.68, 0.08);
    const snitchGroup = new THREE.Group();
    snitchGroup.position.copy(HOVER_POS);
    snitchGroup.scale.setScalar(SNITCH_SCALE);
    diorama.add(snitchGroup);

    const snitchCoreMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: snitchPBR.map,
        bumpMap: snitchPBR.bumpMap,
        bumpScale: 0.018,
        roughnessMap: snitchPBR.roughnessMap,
        metalness: 0.88,
        roughness: 0.28,
      })
    );
    const snitchWingMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: featherPBR.map,
        bumpMap: featherPBR.bumpMap,
        bumpScale: 0.014,
        metalness: 0.86,
        roughness: 0.24,
        side: THREE.DoubleSide,
      })
    );
    const snitchTrimMat = regMat(
      new THREE.MeshStandardMaterial({ color: '#DFBE7C', metalness: 0.92, roughness: 0.22 })
    );

    const snitchCore = new THREE.Mesh(regGeo(new THREE.SphereGeometry(0.24, 64, 64)), snitchCoreMat);
    snitchCore.castShadow = true;
    snitchCore.receiveShadow = true;
    snitchGroup.add(snitchCore);

    const seamGeo = regGeo(new THREE.TorusGeometry(0.242, 0.007, 10, 64));
    [[0.34, 0.12, 0], [-0.55, 0.6, 0.4], [1.08, -0.34, 0.78]].forEach(([rx, ry, rz]) => {
      const ring = new THREE.Mesh(seamGeo, snitchTrimMat);
      ring.rotation.set(rx, ry, rz);
      snitchGroup.add(ring);
    });

    const sockGeo = regGeo(new THREE.CylinderGeometry(0.04, 0.052, 0.054, 20));
    [-1, 1].forEach((side) => {
      const cap = new THREE.Mesh(sockGeo, snitchTrimMat);
      cap.position.set(side * 0.225, 0.05, -0.015);
      cap.rotation.z = side * -Math.PI / 2;
      snitchGroup.add(cap);
    });

    const leftWing = buildSnitchWing(-1, snitchTrimMat, snitchWingMat, regGeo);
    const rightWing = buildSnitchWing(1, snitchTrimMat, snitchWingMat, regGeo);
    snitchGroup.add(leftWing.pivot);
    snitchGroup.add(rightWing.pivot);

    const snitchHit = new THREE.Mesh(
      regGeo(new THREE.BoxGeometry(1.1, 1.5, 0.7)),
      regMat(new THREE.MeshBasicMaterial({ visible: false }))
    );
    snitchHit.position.set(HOVER_POS.x, HOVER_POS.y, HOVER_POS.z + 0.15);
    snitchHit.userData.hoverTag = 'snitch';
    diorama.add(snitchHit);

    // Subtle micro-sparkles (active flight ONLY!)
    const TRAIL_N = 140;
    const trailPos = new Float32Array(TRAIL_N * 3);
    const trailCol = new Float32Array(TRAIL_N * 3);
    const trailLife = new Float32Array(TRAIL_N);
    const trailMax = new Float32Array(TRAIL_N);
    const trailVel = new Float32Array(TRAIL_N * 3);
    for (let i = 0; i < TRAIL_N; i++) trailPos[i * 3 + 1] = -999;

    const trailGeo = regGeo(new THREE.BufferGeometry());
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
    trailGeo.setAttribute('color', new THREE.BufferAttribute(trailCol, 3));
    const trailMat = regMat(
      new THREE.PointsMaterial({
        map: starTex,
        size: 0.12,
        vertexColors: true,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const trailPoints = new THREE.Points(trailGeo, trailMat);
    trailPoints.frustumCulled = false;
    scene.add(trailPoints);

    const cStart = new THREE.Color('#FFF2CC');
    const cEnd = new THREE.Color('#C9973E');
    const tmpCol = new THREE.Color();
    let trailCursor = 0;

    const spawnSparkle = (origin) => {
      const i = trailCursor;
      trailCursor = (trailCursor + 1) % TRAIL_N;
      trailPos[i * 3] = origin.x + (Math.random() - 0.5) * 0.1;
      trailPos[i * 3 + 1] = origin.y + (Math.random() - 0.5) * 0.1;
      trailPos[i * 3 + 2] = origin.z + (Math.random() - 0.5) * 0.1;
      trailVel[i * 3] = (Math.random() - 0.5) * 0.22;
      trailVel[i * 3 + 1] = (Math.random() - 0.35) * 0.22;
      trailVel[i * 3 + 2] = (Math.random() - 0.5) * 0.22;
      trailMax[i] = 0.72 + Math.random() * 0.24;
      trailLife[i] = trailMax[i];
    };

    const orbitCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(2.45, 0.05, 1.3),
        new THREE.Vector3(0.4, 0.75, 1.55),
        new THREE.Vector3(-1.35, 1.48, 1.2),
        new THREE.Vector3(-1.45, 0.15, 0.35),
        new THREE.Vector3(-1.2, -1.05, 1.1),
        new THREE.Vector3(0.9, -1.18, 1.45),
        new THREE.Vector3(3.35, -0.75, 1.0),
        new THREE.Vector3(3.55, 0.65, -0.45),
        new THREE.Vector3(1.5, 1.75, -0.65),
      ],
      true,
      'catmullrom',
      0.5
    );

    /* ── Interactive Raycasting + Gentle Living Camera Parallax ── */
    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2(0, 0);
    let hoverTag = null;
    const hitTargets = [hatBooksHit, snitchHit];

    let hatHover = 0;
    let hatTossT = -1;
    let prevHatRotY = 0;
    let tasselVel = 0;
    let tasselAngle = 0;

    let snitchPhase = 'FLOAT';
    let phaseT = 0;
    const launchStart = new THREE.Vector3();
    const returnStart = new THREE.Vector3();
    const returnStartQuat = new THREE.Quaternion();
    const targetQuat = new THREE.Quaternion();
    const tmpPos = new THREE.Vector3();
    const tmpTan = new THREE.Vector3();
    const tmpPrevTan = new THREE.Vector3();
    const lookMatrix = new THREE.Matrix4();
    const upVec = new THREE.Vector3(0, 1, 0);

    const onPointerMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(hitTargets, false);
      const nextTag = hits[0]?.object?.userData?.hoverTag || null;
      if (nextTag === 'snitch' && hoverTag !== 'snitch' && snitchPhase === 'FLOAT' && !reducedMotion) {
        snitchPhase = 'LAUNCH';
        phaseT = 0;
        launchStart.copy(snitchGroup.position);
      }
      hoverTag = nextTag;
      renderer.domElement.style.cursor = hoverTag ? 'pointer' : 'default';
    };

    const onPointerDown = () => {
      if (reducedMotion) return;
      if (hoverTag === 'hat') hatTossT = 0;
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    /* ── Render Loop ── */
    let globalT = 0;
    let lastNow = null;
    let rafId = null;

    const animate = (now) => {
      rafId = requestAnimationFrame(animate);
      if (!inViewRef.current) {
        lastNow = null;
        return;
      }
      if (lastNow === null) lastNow = now;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      globalT += dt;

      if (reducedMotion) {
        leftWing.pivot.rotation.set(0.05, -0.16, 0.14);
        rightWing.pivot.rotation.set(0.05, 0.16, -0.14);
        renderer.render(scene, camera);
        return;
      }

      const damp = 1 - Math.exp(-7.5 * dt);

      // Gentle living museum camera parallax
      const targetCamX = pointerNDC.x * 0.24;
      const targetCamY = baseCamPos.y + pointerNDC.y * 0.12;
      camera.position.x += (targetCamX - camera.position.x) * (1 - Math.exp(-3.2 * dt));
      camera.position.y += (targetCamY - camera.position.y) * (1 - Math.exp(-3.2 * dt));
      camera.lookAt(0, CAM_LOOK_Y, 0);

      // Pulse Yr 2 halo
      if (yr2Halo) yr2Halo.scale.setScalar(1 + Math.sin(globalT * 2.4) * 0.1);

      // Gentle botanical sway
      vineGroups.forEach((v) => { v.g.rotation.z = Math.sin(globalT * 1.1 + v.phase) * 0.032; });
      sprigGroup.rotation.z = Math.sin(globalT * 1.2) * 0.025;

      // Graduation Cap levitation (ONLY cap rises; heavy books stay seated flush!)
      hatHover += ((hoverTag === 'hat' ? 1 : 0) - hatHover) * damp;
      let tossY = 0;
      let tossSpin = 0;
      if (hatTossT >= 0) {
        hatTossT += dt;
        const tp = hatTossT / 0.85;
        if (tp >= 1) hatTossT = -1;
        else {
          tossY = Math.sin(tp * Math.PI) * 0.56;
          tossSpin = tp * Math.PI * 2;
        }
      }
      const bob = hatHover > 0.05 ? Math.sin(globalT * 2.6) * 0.032 * hatHover : 0;
      hatGroup.position.y = HAT_REST_Y + hatHover * 0.34 + bob + tossY;
      const nextHatRotY = hatHover * 0.32 + tossSpin;
      hatGroup.rotation.y = nextHatRotY;
      hatGroup.rotation.x = hatHover * 0.1;
      hatGroup.rotation.z = -hatHover * 0.05;

      // Real damped pendulum swing on tassel
      const angVel = (nextHatRotY - prevHatRotY) / dt;
      prevHatRotY = nextHatRotY;
      const breeze = Math.sin(globalT * 1.5) * 0.04;
      tasselVel += (-angVel * 0.32 - (tasselAngle - breeze) * 20 - tasselVel * 4.8) * dt;
      tasselAngle = clamp(tasselAngle + tasselVel * dt, -0.5, 0.5);
      tasselPivot.rotation.z = tasselAngle;

      // Golden Snitch 4-phase flight (hover-only trigger)
      phaseT += dt;
      let wingFreq = 3.2;
      let wingAmp = 0.075;
      let emitTrail = false;

      if (snitchPhase === 'FLOAT') {
        const micro = (globalT % 2.4) < 0.55;
        wingFreq = micro ? 22.0 : 3.2;
        wingAmp = micro ? 0.22 : 0.075;
        snitchGroup.position.set(
          HOVER_POS.x + Math.sin(globalT * 0.9) * 0.025,
          HOVER_POS.y + Math.sin(globalT * 1.9) * 0.035,
          HOVER_POS.z
        );
        snitchGroup.rotation.set(
          Math.cos(globalT * 1.9) * 0.03,
          Math.sin(globalT * 0.7) * 0.12,
          Math.cos(globalT * 0.9) * 0.03
        );
      } else if (snitchPhase === 'LAUNCH') {
        wingFreq = 40.0;
        wingAmp = 0.34;
        emitTrail = true;
        const p = clamp(phaseT / 0.65, 0, 1);
        const e = easeInOutCubic(p);
        snitchGroup.position.lerpVectors(launchStart, orbitCurve.getPointAt(0), e);
        snitchGroup.rotation.y = -e * 0.4;
        snitchGroup.rotation.x = e * 0.15;
        if (p >= 1) {
          snitchPhase = 'ORBIT_TWO_ROUNDS';
          phaseT = 0;
        }
      } else if (snitchPhase === 'ORBIT_TWO_ROUNDS') {
        const p = clamp(phaseT / 5.2, 0, 1);
        const lapFrac = (p * 2.0) % 1.0;
        wingFreq = 36.0;
        wingAmp = 0.32;
        emitTrail = true;

        orbitCurve.getPointAt(lapFrac, tmpPos);
        tmpPos.y += Math.sin(p * Math.PI * 4) * 0.1;
        snitchGroup.position.copy(tmpPos);

        orbitCurve.getTangentAt(lapFrac, tmpTan);
        orbitCurve.getTangentAt((lapFrac + 0.98) % 1, tmpPrevTan);
        lookMatrix.lookAt(tmpPos, tmpPos.clone().add(tmpTan), upVec);
        targetQuat.setFromRotationMatrix(lookMatrix);
        const cross = tmpPrevTan.x * tmpTan.z - tmpPrevTan.z * tmpTan.x;
        targetQuat.multiply(
          new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), clamp(cross * 4.2, -0.5, 0.5))
        );
        snitchGroup.quaternion.slerp(targetQuat, 1 - Math.exp(-12 * dt));

        if (p >= 1) {
          snitchPhase = 'RETURN';
          phaseT = 0;
          returnStart.copy(snitchGroup.position);
          returnStartQuat.copy(snitchGroup.quaternion);
        }
      } else if (snitchPhase === 'RETURN') {
        const p = clamp(phaseT / 1.05, 0, 1);
        const e = easeOutCubic(p);
        wingFreq = 30.0 * (1 - e * 0.78);
        wingAmp = 0.28 * (1 - e * 0.72);
        emitTrail = p < 0.55;
        snitchGroup.position.lerpVectors(returnStart, HOVER_POS, e);
        snitchGroup.position.y += Math.sin(p * Math.PI) * 0.24;
        targetQuat.identity();
        snitchGroup.quaternion.slerpQuaternions(returnStartQuat, targetQuat, e);
        if (p >= 1) {
          snitchPhase = 'FLOAT';
          phaseT = 0;
        }
      }

      [leftWing, rightWing].forEach((w, wi) => {
        const side = wi === 0 ? -1 : 1;
        const flap = Math.sin(globalT * wingFreq) * wingAmp;
        w.pivot.rotation.y = side * (-0.15 + flap * 0.4);
        w.pivot.rotation.z = side * (-0.12 - flap * 0.88);
        w.blades.forEach((bg) => {
          const lag = Math.sin(globalT * wingFreq - bg.userData.phaseLag * (wingFreq > 15 ? 2.2 : 1)) * (wingAmp * 0.24);
          bg.rotation.z = bg.userData.baseRotZ - side * lag;
        });
      });

      if (emitTrail) {
        for (let c = 0; c < 3; c++) spawnSparkle(snitchGroup.position);
      }

      for (let i = 0; i < TRAIL_N; i++) {
        if (trailLife[i] <= 0) {
          trailPos[i * 3 + 1] = -999;
          continue;
        }
        trailLife[i] -= dt;
        const age = 1 - clamp(trailLife[i] / trailMax[i], 0, 1);
        trailPos[i * 3] += trailVel[i * 3] * dt;
        trailPos[i * 3 + 1] += (trailVel[i * 3 + 1] - 0.04) * dt;
        trailPos[i * 3 + 2] += trailVel[i * 3 + 2] * dt;
        tmpCol.lerpColors(cStart, cEnd, age);
        const fade = 1 - age;
        trailCol[i * 3] = tmpCol.r * fade;
        trailCol[i * 3 + 1] = tmpCol.g * fade;
        trailCol[i * 3 + 2] = tmpCol.b * fade;
      }
      trailGeo.attributes.position.needsUpdate = true;
      trailGeo.attributes.color.needsUpdate = true;

      renderer.render(scene, camera);
    };

    renderer.compile(scene, camera);
    rafId = requestAnimationFrame(animate);

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || window.innerWidth;
      const nh = container.clientHeight || window.innerHeight;
      updateCamera(nw, nh);
      renderer.setSize(nw, nh);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, nw < 768 ? 1.35 : 2));

      // Repaint crisp mipmap-free text decals if viewport pixel density shifted >15%
      const nextPlatePxW = computePlanePxW(PLATE_LABEL_W, plateZFront + 0.029);
      if (Math.abs(nextPlatePxW - lastPlatePxW) / Math.max(1, lastPlatePxW) > 0.15) {
        lastPlatePxW = nextPlatePxW;
        const old = plateLabelTex;
        plateLabelTex = createBrassPlateTextTexture(edu?.range || '2025–2029', nextPlatePxW);
        plateLabelMat.map = plateLabelTex;
        plateLabelMat.needsUpdate = true;
        old.dispose();
      }
      const nextYrPxW = computePlanePxW(yrPlaneW, yrPlaneZ);
      if (Math.abs(nextYrPxW - lastYrPxW) / Math.max(1, lastYrPxW) > 0.15) {
        lastYrPxW = nextYrPxW;
        const old = yrLabelsTex;
        yrLabelsTex = createYearLabelsTexture(
          edu?.years,
          edu?.activeYearIndex,
          yrPlaneW,
          yrPlaneH,
          spineLen,
          nextYrPxW
        );
        yrLabelsMat.map = yrLabelsTex;
        yrLabelsMat.needsUpdate = true;
        old.dispose();
      }
      const nextBoardPxW = computePlanePxW(TEXT_PLANE_W, TEXT_PLANE_Z);
      if (Math.abs(nextBoardPxW - lastBoardPxW) / Math.max(1, lastBoardPxW) > 0.15) {
        lastBoardPxW = nextBoardPxW;
        const old = boardTex;
        boardTex = createCredentialBoardTexture({
          title: edu?.title,
          institution: edu?.institution,
          rows: edu?.rows || [],
          targetPxW: nextBoardPxW,
        });
        textPlaneMat.map = boardTex;
        textPlaneMat.needsUpdate = true;
        old.dispose();
      }
    };
    window.addEventListener('resize', onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      ro.disconnect();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      plateLabelTex.dispose();
      yrLabelsTex.dispose();
      boardTex.dispose();
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [edu]);

  if (fallback) {
    return (
      <div className="w-full h-full flex items-center justify-center p-8 text-center text-[#5A4336]">
        <div className="max-w-lg rounded-2xl bg-[#F7F1E7] border border-[#D2B086] p-6 shadow-md">
          <h3 className="serif text-xl font-bold text-[#2D211A]">{edu?.title}</h3>
          <p className="text-sm text-[#C4704D] mt-1">{edu?.institution}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="w-full h-full relative"
      aria-label="Education & Qualification 3D Sunlit Museum Diorama"
    />
  );
}
