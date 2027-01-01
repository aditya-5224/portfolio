import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  createHoneyOakTextures,
  createSoftShadowTexture,
} from './problemSolvingTextures.js';
import {
  createTactileSurfaceTextures,
  createBookPagesTexture,
  createChampagneSnitchTextures,
  createBrightFeatherTextures,
  createFourPointStarTexture,
  createBrassPlateTexture,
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

/* ── Sculpted Curved Filigree Wing (5 Beveled Blades, Strictly Symmetrical) ── */
function buildSnitchWing(side, spineMat, featherMat, regGeo) {
  const pivot = new THREE.Group();
  pivot.position.set(side * 0.22, 0.05, -0.015);

  const spineCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(side * 0.19, 0.17, -0.035),
    new THREE.Vector3(side * 0.4, 0.4, -0.095),
    new THREE.Vector3(side * 0.58, 0.66, -0.15),
  ]);
  pivot.add(
    new THREE.Mesh(regGeo(new THREE.TubeGeometry(spineCurve, 22, 0.015, 8, false)), spineMat)
  );

  const blades = [
    { len: 0.72, w: 0.088, angleZ: 0.88, zOff: -0.014, rotY: -0.08 },
    { len: 0.62, w: 0.079, angleZ: 0.71, zOff: -0.03, rotY: -0.14 },
    { len: 0.52, w: 0.07, angleZ: 0.54, zOff: -0.046, rotY: -0.2 },
    { len: 0.41, w: 0.062, angleZ: 0.37, zOff: -0.062, rotY: -0.26 },
    { len: 0.31, w: 0.054, angleZ: 0.2, zOff: -0.078, rotY: -0.32 },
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
    bg.position.set(side * (0.025 + idx * 0.017), 0.008 - idx * 0.015, cfg.zOff);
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
    scene.background = new THREE.Color('#D8C8B5');

    const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 60);
    const baseCamPos = { x: 0, y: 0.36, z: 11.4 };
    const updateCamera = (w, h) => {
      const aspect = w / Math.max(1, h);
      const zScale = clamp((16 / 9) / aspect, 0.94, 1.32);
      camera.aspect = aspect;
      baseCamPos.z = 11.4 * zScale;
      camera.position.set(baseCamPos.x, baseCamPos.y, baseCamPos.z);
      camera.lookAt(0, -0.25, 0);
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

    /* ── Warm Sunlit Morning Studio Lighting + Back Wall + Travertine Floor ── */
    scene.add(new THREE.HemisphereLight('#FFF8EC', '#D6BFA4', 0.92));

    const sunLight = new THREE.DirectionalLight('#FFF0D4', 1.75);
    sunLight.position.set(-6.5, 7.2, 6.2);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.radius = 5;
    sunLight.shadow.bias = -0.00035;
    sunLight.shadow.normalBias = 0.02;
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 26;
    sunLight.shadow.camera.left = -7.5;
    sunLight.shadow.camera.right = 7.5;
    sunLight.shadow.camera.top = 5;
    sunLight.shadow.camera.bottom = -4;
    scene.add(sunLight);

    /* ── Procedural PBR Textures & Exact Sampled Reference Materials ── */
    const wallPBR = createTactileSurfaceTextures({
      baseRgb: [212, 196, 178], // exact warm taupe-cream wall (#D0BFAD -> #BFAD95)
      mottle: 11,
      grain: 5,
      repeat: 3,
      seed: 91,
      baseRoughness: 0.94,
    });
    const creamPBR = createTactileSurfaceTextures({
      baseRgb: [234, 223, 205], // exact dais cream (#EADFCD)
      mottle: 7,
      grain: 4,
      repeat: 2.2,
      seed: 101,
      baseRoughness: 0.89,
    });
    const terraPBR = createTactileSurfaceTextures({
      baseRgb: [204, 132, 98], // exact warm terracotta clay
      mottle: 13,
      grain: 7,
      repeat: 1.5,
      seed: 202,
      baseRoughness: 0.88,
    });
    const oakPBR = createHoneyOakTextures({
      baseHex: '#CC9D69', // exact fluted honey-oak slats (#CC9D69)
      grainHex: '#A56C41',
      vertical: true,
      seed: 303,
    });
    const pagesTex = regTex(createBookPagesTexture());
    const snitchPBR = createChampagneSnitchTextures(512);
    const featherPBR = createBrightFeatherTextures(512);
    const starTex = regTex(createFourPointStarTexture(128));
    const shadowTex = regTex(createSoftShadowTexture(0.32));

    [
      wallPBR.map, wallPBR.bumpMap, wallPBR.roughnessMap,
      creamPBR.map, creamPBR.bumpMap, creamPBR.roughnessMap,
      terraPBR.map, terraPBR.bumpMap, terraPBR.roughnessMap,
      oakPBR.map, oakPBR.bumpMap, oakPBR.roughnessMap,
      snitchPBR.map, snitchPBR.bumpMap, snitchPBR.roughnessMap,
      featherPBR.map, featherPBR.bumpMap,
    ].forEach(regTex);

    const wallMat = regMat(
      new THREE.MeshStandardMaterial({
        map: wallPBR.map,
        bumpMap: wallPBR.bumpMap,
        bumpScale: 0.012,
        roughness: 0.94,
      })
    );
    const daisMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: creamPBR.map,
        bumpMap: creamPBR.bumpMap,
        bumpScale: 0.01,
        roughness: 0.89,
      })
    );
    const ivoryBoardMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: creamPBR.map,
        bumpMap: creamPBR.bumpMap,
        bumpScale: 0.005,
        roughness: 0.87,
      })
    );
    const terraMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: terraPBR.map,
        bumpMap: terraPBR.bumpMap,
        bumpScale: 0.018,
        roughnessMap: terraPBR.roughnessMap,
        roughness: 0.88,
      })
    );
    const oakMat = regMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: oakPBR.map,
        bumpMap: oakPBR.bumpMap,
        bumpScale: 0.014,
        roughnessMap: oakPBR.roughnessMap,
        roughness: 0.62,
        metalness: 0.04,
      })
    );
    const brassMat = regMat(
      new THREE.MeshStandardMaterial({ color: '#C5A06A', metalness: 0.86, roughness: 0.28 })
    );
    const hatMat = regMat(
      new THREE.MeshStandardMaterial({ color: '#211F1A', roughness: 0.88, metalness: 0.02 })
    );
    const tasselMat = regMat(
      new THREE.MeshStandardMaterial({ color: '#B1785D', roughness: 0.72 })
    );
    const pagesMat = regMat(new THREE.MeshStandardMaterial({ map: pagesTex, roughness: 0.9 }));
    const leafDarkMat = regMat(
      new THREE.MeshStandardMaterial({ color: '#5A6D44', roughness: 0.78, side: THREE.DoubleSide })
    );
    const leafLightMat = regMat(
      new THREE.MeshStandardMaterial({ color: '#7D8B5E', roughness: 0.76, side: THREE.DoubleSide })
    );
    const succMat = regMat(new THREE.MeshStandardMaterial({ color: '#86885A', roughness: 0.72 }));
    const soilMat = regMat(new THREE.MeshStandardMaterial({ color: '#453123', roughness: 0.96 }));
    const budVaseMat = regMat(
      new THREE.MeshStandardMaterial({
        color: '#DECDB3',
        roughness: 0.86,
      })
    );
    const pedestalMat = regMat(
      new THREE.MeshStandardMaterial({
        color: '#DFD0B9',
        roughness: 0.88,
      })
    );
    const contactMat = regMat(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      })
    );

    const FLOOR_Y = -1.95;

    // Seamless full-bleed studio back wall & travertine floor (ZERO watermarks, ZERO borders!)
    const backWall = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(36, 18)), wallMat);
    backWall.position.set(0, 3.2, -1.65);
    backWall.receiveShadow = true;
    scene.add(backWall);

    const floorMesh = new THREE.Mesh(
      regGeo(new THREE.PlaneGeometry(36, 14)),
      regMat(
        new THREE.MeshStandardMaterial({
          color: '#E9DBC9',
          bumpMap: creamPBR.bumpMap,
          bumpScale: 0.008,
          roughness: 0.88,
        })
      )
    );
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.set(0, FLOOR_Y, 1.5);
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    // Off-camera window mullion slats casting soft diagonal morning light onto left wall
    const mullionGroup = new THREE.Group();
    const mullionMat = regMat(new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
    const mBarV = regGeo(new THREE.BoxGeometry(0.45, 14, 0.2));
    const mBarH = regGeo(new THREE.BoxGeometry(10, 0.38, 0.2));
    [-3.2, 0.8].forEach((mx) => {
      const m = new THREE.Mesh(mBarV, mullionMat);
      m.position.set(mx, 0, 0);
      m.castShadow = true;
      mullionGroup.add(m);
    });
    const mh = new THREE.Mesh(mBarH, mullionMat);
    mh.rotation.z = 0.28;
    mh.castShadow = true;
    mullionGroup.add(mh);
    mullionGroup.position.set(-5.8, 4.6, 3.8);
    mullionGroup.lookAt(0, 0, -1.65);
    scene.add(mullionGroup);

    const diorama = new THREE.Group();
    scene.add(diorama);

    /* ── 1. Stepped 3-Tier Cream Limewash Dais ── */
    const steps = [
      { w: 8.6, d: 2.65, h: 0.14 },
      { w: 8.02, d: 2.28, h: 0.14 },
      { w: 7.46, d: 1.94, h: 0.14 },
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

    // Engraved Brushed Antique-Brass Nameplate ("2025–2029")
    const plateTex = regTex(createBrassPlateTexture(edu?.range || '2025–2029'));
    const plateMesh = new THREE.Mesh(
      regGeo(new RoundedBoxGeometry(1.1, 0.32, 0.04, 2, 0.012)),
      regMat(new THREE.MeshStandardMaterial({ map: plateTex, metalness: 0.85, roughness: 0.3 }))
    );
    plateMesh.position.set(PILLAR_X, PILLAR_TOP_Y - 0.38, PILLAR_Z + PILLAR_D / 2 + 0.006);
    plateMesh.castShadow = true;
    diorama.add(plateMesh);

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
      const stud = new THREE.Mesh(studGeo, isAct ? tasselMat : brassMat);
      stud.position.set(PILLAR_X - 0.16, sy, PILLAR_Z + PILLAR_D / 2 + 0.022);
      stud.scale.set(isAct ? 1.25 : 0.95, isAct ? 1.25 : 0.95, 0.55);
      diorama.add(stud);
      if (isAct) {
        yr2Halo = new THREE.Mesh(
          regGeo(new THREE.TorusGeometry(0.084, 0.02, 12, 28)),
          regMat(
            new THREE.MeshStandardMaterial({
              color: '#FAF3E8',
              emissive: '#FFE4B8',
              emissiveIntensity: 0.45,
              roughness: 0.35,
            })
          )
        );
        yr2Halo.position.set(PILLAR_X - 0.16, sy, PILLAR_Z + PILLAR_D / 2 + 0.022);
        diorama.add(yr2Halo);
      }
    }

    const yrLabelsTex = regTex(createYearLabelsTexture(edu?.years, edu?.activeYearIndex));
    const yrLabelsMesh = new THREE.Mesh(
      regGeo(new THREE.PlaneGeometry(0.55, spineLen + 0.42)),
      regMat(new THREE.MeshBasicMaterial({ map: yrLabelsTex, transparent: true, depthWrite: false }))
    );
    yrLabelsMesh.position.set(PILLAR_X + 0.2, (spineTop + spineBot) / 2, PILLAR_Z + PILLAR_D / 2 + 0.025);
    diorama.add(yrLabelsMesh);

    /* ── 3. REAL 3D Hardcover Books + Diploma Scroll (Seated MATHEMTICALLY FLUSH at y = PILLAR_TOP_Y!) ── */
    const booksGroup = new THREE.Group();
    booksGroup.position.set(PILLAR_X + 0.16, PILLAR_TOP_Y, PILLAR_Z + 0.04);
    diorama.add(booksGroup);

    const bookColors = ['#A86246', '#EDE3D4', '#3E332C'];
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

    // Rolled parchment diploma scroll seated FLUSH on top of pillar (y = radius = 0.06)
    const diploma = new THREE.Group();
    diploma.position.set(0.22, 0.06, 0.42);
    diploma.rotation.set(0, -0.18, Math.PI / 2);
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

    // Top-left pillar pothos
    const pothosGroup = new THREE.Group();
    pothosGroup.position.set(PILLAR_X - 0.56, PILLAR_TOP_Y, PILLAR_Z + 0.24);
    diorama.add(pothosGroup);

    const pPot = new THREE.Mesh(
      regGeo(
        new THREE.LatheGeometry(
          [
            new THREE.Vector2(0, 0),
            new THREE.Vector2(0.11, 0),
            new THREE.Vector2(0.145, 0.23),
            new THREE.Vector2(0.155, 0.25),
            new THREE.Vector2(0.13, 0.25),
          ],
          20
        )
      ),
      ivoryBoardMat
    );
    pPot.castShadow = true;
    pPot.receiveShadow = true;
    pothosGroup.add(pPot);
    const pSoil = new THREE.Mesh(regGeo(new THREE.CircleGeometry(0.13, 16)), soilMat);
    pSoil.rotation.x = -Math.PI / 2;
    pSoil.position.y = 0.225;
    pothosGroup.add(pSoil);

    [
      { dx: -0.06, len: 1.05, n: 7 },
      { dx: 0.03, len: 0.86, n: 6 },
      { dx: -0.1, len: 0.72, n: 5 },
      { dx: 0.07, len: 0.56, n: 4 },
    ].forEach((st, si) => {
      const vg = new THREE.Group();
      vg.position.set(st.dx, 0.23, 0.06);
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(-0.14, -st.len * 0.28, 0.08),
        new THREE.Vector3(-0.08, -st.len * 0.65, 0.04),
        new THREE.Vector3(-0.16, -st.len, 0.07),
      ]);
      vg.add(new THREE.Mesh(regGeo(new THREE.TubeGeometry(curve, 12, 0.008, 5, false)), leafDarkMat));
      for (let i = 0; i < st.n; i++) {
        const pt = curve.getPoint((i + 0.6) / st.n);
        const lf = new THREE.Mesh(leafGeo, (i + si) % 2 === 0 ? leafLightMat : leafDarkMat);
        lf.position.set(pt.x + (i % 2 === 0 ? 0.03 : -0.03), pt.y, pt.z + 0.02);
        lf.rotation.set(Math.PI * 0.66, i % 2 === 0 ? 0.5 : -0.5, i % 2 === 0 ? -0.4 : 0.4);
        lf.castShadow = true;
        vg.add(lf);
      }
      pothosGroup.add(vg);
      vineGroups.push({ g: vg, phase: si * 1.1 });
    });

    // Bottom-left dais succulent
    const succGroup = new THREE.Group();
    succGroup.position.set(-3.45, DAIS_TOP_Y, 0.34);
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
      terraMat
    );
    sPot.castShadow = true;
    sPot.receiveShadow = true;
    succGroup.add(sPot);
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

    // Bottom-right dais cream stoneware bud vase + sage sprigs
    const vaseGroup = new THREE.Group();
    vaseGroup.position.set(3.42, DAIS_TOP_Y, 0.28);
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
      daisMat
    );
    archFrame.position.set(ARCH_X, DAIS_TOP_Y, ARCH_Z);
    archFrame.castShadow = true;
    archFrame.receiveShadow = true;
    diorama.add(archFrame);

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

    const NICHE_WORLD_X = BOARD_X + NICHE_LOCAL_X;
    const NICHE_WORLD_BOT_Y = BOARD_Y + NICHE_BOT_Y;
    const archRim = new THREE.Mesh(
      regGeo(
        createRoundedArchFrameGeo(
          NICHE_W + 0.16, NICHE_H + 0.08, (NICHE_W + 0.16) / 2,
          NICHE_W, NICHE_H, NICHE_W / 2, BOARD_D + 0.05, 0.018
        )
      ),
      ivoryBoardMat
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

    // Razor-sharp 2048x1024 Board Typography Plane
    const boardTex = regTex(
      createCredentialBoardTexture({
        title: edu?.title,
        institution: edu?.institution,
        rows: edu?.rows || [],
      })
    );
    boardTex.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy());
    const textPlane = new THREE.Mesh(
      regGeo(new THREE.PlaneGeometry(3.05, 2.02)),
      regMat(new THREE.MeshBasicMaterial({ map: boardTex, transparent: true }))
    );
    textPlane.position.set(BOARD_X - 0.72, BOARD_Y + 0.02, BOARD_Z + BOARD_D / 2 + 0.018);
    diorama.add(textPlane);

    /* ── 8. Jewel-Grade Antique-Brass 3D Golden Snitch (Hover-Only 2-Round Flight!) ── */
    const HOVER_POS = new THREE.Vector3(NICHE_WORLD_X, NICHE_WORLD_BOT_Y + 0.76, 0.08);
    const snitchGroup = new THREE.Group();
    snitchGroup.position.copy(HOVER_POS);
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
      camera.lookAt(0, -0.25, 0);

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
          tossY = Math.sin(tp * Math.PI) * 0.44;
          tossSpin = tp * Math.PI * 2;
        }
      }
      const bob = hatHover > 0.05 ? Math.sin(globalT * 2.6) * 0.028 * hatHover : 0;
      hatGroup.position.y = HAT_REST_Y + hatHover * 0.26 + bob + tossY;
      const nextHatRotY = hatHover * 0.26 + tossSpin;
      hatGroup.rotation.y = nextHatRotY;
      hatGroup.rotation.x = hatHover * 0.12;
      hatGroup.rotation.z = -hatHover * 0.06;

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
