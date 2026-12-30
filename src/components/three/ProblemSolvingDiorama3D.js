import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  createLimewashTextures,
  createTerracottaTextures,
  createHoneyOakTextures,
  createStudioWallTexture,
  createSoftShadowTexture,
  createSparkleSpriteTexture,
  createDustSpriteTexture,
  createBadgeTexture,
  createWallStatsPainter,
  createPlaqueTextPainter,
  createDonutLabelPainter,
  createTopicLabelPainter,
  BADGE_DEFS,
} from './problemSolvingTextures.js';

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

/* ── Easing utilities (smooth C1 physical settle, zero rubber bounce) ── */
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const seg = (t, start, end) => clamp01((t - start) / Math.max(0.0001, end - start));
const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);
const easeInOutCubic = (x) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const easeOutQuint = (x) => 1 - Math.pow(1 - x, 5);
// Smooth sine-damped micro-settle impulse (0 -> peak -> 0) for physical landing
const settlePulse = (x) => {
  if (x <= 0 || x >= 1) return 0;
  return Math.sin(x * Math.PI) * Math.exp(-3.2 * x) * 1.45;
};

/* ── Smooth Clockwise Arc Torus Geometry ordered by angle for zero-GC drawRange sweep ── */
function createOrderedArcTorus(radius, tube, radialSegments, tubularSegments, startAngle, arcAngle) {
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    // Start at 12 o'clock (Math.PI / 2) and go clockwise (-angle)
    const u = startAngle - t * arcAngle;
    const cu = Math.cos(u);
    const su = Math.sin(u);

    for (let j = 0; j <= radialSegments; j++) {
      const v = (j / radialSegments) * Math.PI * 2;
      const cv = Math.cos(v);
      const sv = Math.sin(v);

      const x = (radius + tube * cv) * cu;
      const y = (radius + tube * cv) * su;
      const z = tube * sv;
      positions.push(x, y, z);

      const nx = cv * cu;
      const ny = cv * su;
      const nz = sv;
      normals.push(nx, ny, nz);

      uvs.push(t, j / radialSegments);
    }
  }

  const stride = radialSegments + 1;
  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      // Outward-facing CCW winding for clockwise u sweep (-arcAngle)
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

/* ── Rounded Stadium/Oval Shape Helper ── */
function createStadiumShape(width, depth) {
  const r = depth / 2;
  const hw = Math.max(0.01, width / 2 - r);
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -r);
  shape.lineTo(hw, -r);
  shape.absarc(hw, 0, r, -Math.PI / 2, Math.PI / 2, false);
  shape.lineTo(-hw, r);
  shape.absarc(-hw, 0, r, Math.PI / 2, (Math.PI * 3) / 2, false);
  return shape;
}

/* ── Rounded Corner Rect Shape Helper ── */
function createRoundedTopShape(w, h, rTop = 0.52, rBot = 0.14) {
  const shape = new THREE.Shape();
  const hw = w / 2;
  shape.moveTo(-hw + rBot, 0);
  shape.lineTo(hw - rBot, 0);
  shape.quadraticCurveTo(hw, 0, hw, rBot);
  shape.lineTo(hw, h - rTop);
  shape.quadraticCurveTo(hw, h, hw - rTop, h);
  shape.lineTo(-hw + rTop, h);
  shape.quadraticCurveTo(-hw, h, -hw, h - rTop);
  shape.lineTo(-hw, rBot);
  shape.quadraticCurveTo(-hw, 0, -hw + rBot, 0);
  return shape;
}

/* ── Potted Trailing Pothos / Ivy Plant Builder ── */
function createTrailingPlant(creamMat, soilMat, leafDarkMat, leafLightMat, registerGeo) {
  const group = new THREE.Group();

  // Matte cream ceramic pot
  const potPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.18, 0.0),
    new THREE.Vector2(0.22, 0.24),
    new THREE.Vector2(0.23, 0.34),
    new THREE.Vector2(0.19, 0.34),
    new THREE.Vector2(0.17, 0.28),
  ];
  const potGeo = new THREE.LatheGeometry(potPts, 28);
  registerGeo(potGeo);
  const pot = new THREE.Mesh(potGeo, creamMat);
  pot.castShadow = true;
  pot.receiveShadow = true;
  group.add(pot);

  const soilGeo = new THREE.CylinderGeometry(0.185, 0.185, 0.04, 20);
  registerGeo(soilGeo);
  const soil = new THREE.Mesh(soilGeo, soilMat);
  soil.position.y = 0.29;
  group.add(soil);

  // Leaf shape (heart/pothos leaf)
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.bezierCurveTo(0.06, 0.02, 0.08, 0.1, 0, 0.17);
  leafShape.bezierCurveTo(-0.08, 0.1, -0.06, 0.02, 0, 0);
  const leafGeo = new THREE.ShapeGeometry(leafShape, 6);
  registerGeo(leafGeo);

  // Crown foliage cluster
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2 + (i % 2) * 0.2;
    const rad = 0.06 + (i % 3) * 0.055;
    const leaf = new THREE.Mesh(leafGeo, i % 2 === 0 ? leafDarkMat : leafLightMat);
    leaf.position.set(Math.cos(angle) * rad, 0.33 + (i % 3) * 0.04, Math.sin(angle) * rad);
    leaf.rotation.set(0.45 + (i % 3) * 0.25, -angle + Math.PI / 2, (i % 2 - 0.5) * 0.35);
    leaf.scale.setScalar(0.95 + (i % 4) * 0.16);
    leaf.castShadow = true;
    group.add(leaf);
  }

  // Trailing vines cascading down the upper-left edge
  const vineDefs = [
    { startX: -0.1, startZ: 0.16, len: 1.48, sway: -0.16, count: 14 },
    { startX: 0.02, startZ: 0.2, len: 1.15, sway: -0.08, count: 11 },
    { startX: -0.18, startZ: 0.08, len: 0.98, sway: -0.22, count: 10 },
  ];

  const stemMat = leafDarkMat;
  vineDefs.forEach((v, vi) => {
    const curvePts = [];
    for (let k = 0; k <= 5; k++) {
      const f = k / 5;
      curvePts.push(
        new THREE.Vector3(
          v.startX + v.sway * f + Math.sin(f * 5 + vi) * 0.05,
          0.31 - f * v.len,
          v.startZ + 0.09 * Math.sin(f * Math.PI * 0.7) + 0.06 * f
        )
      );
    }
    const curve = new THREE.CatmullRomCurve3(curvePts);
    const stemGeo = new THREE.TubeGeometry(curve, 18, 0.011, 6, false);
    registerGeo(stemGeo);
    const stem = new THREE.Mesh(stemGeo, stemMat);
    group.add(stem);

    for (let i = 1; i <= v.count; i++) {
      const t = i / (v.count + 0.5);
      const pt = curve.getPoint(t);
      const leaf = new THREE.Mesh(leafGeo, (i + vi) % 2 === 0 ? leafLightMat : leafDarkMat);
      leaf.position.set(
        pt.x + (i % 2 === 0 ? -0.045 : 0.045),
        pt.y,
        pt.z + 0.03
      );
      leaf.rotation.set(
        Math.PI * 0.65 + (i % 3) * 0.14,
        (i % 2 === 0 ? -0.6 : 0.6) + Math.sin(i) * 0.2,
        (i % 2 === 0 ? 0.5 : -0.5)
      );
      const s = 0.75 + (1 - t * 0.45) * 0.55;
      leaf.scale.setScalar(s);
      leaf.castShadow = true;
      group.add(leaf);
    }
  });

  return group;
}

/* ── Small Matte Succulent Pot ── */
function createSucculent(potMat, soilMat, leafMat, scale = 1, registerGeo) {
  const group = new THREE.Group();
  const potPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.11, 0),
    new THREE.Vector2(0.15, 0.2),
    new THREE.Vector2(0.14, 0.22),
  ];
  const potGeo = new THREE.LatheGeometry(potPts, 20);
  registerGeo(potGeo);
  const pot = new THREE.Mesh(potGeo, potMat);
  pot.castShadow = true;
  pot.receiveShadow = true;
  group.add(pot);

  const soilGeo = new THREE.CircleGeometry(0.13, 18);
  registerGeo(soilGeo);
  const soil = new THREE.Mesh(soilGeo, soilMat);
  soil.rotation.x = -Math.PI / 2;
  soil.position.y = 0.195;
  group.add(soil);

  const leafGeo = new THREE.ConeGeometry(0.048, 0.19, 6);
  leafGeo.scale(1, 1, 0.55);
  registerGeo(leafGeo);

  for (let ring = 0; ring < 2; ring++) {
    const n = ring === 0 ? 7 : 5;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + ring * 0.45;
      const blade = new THREE.Mesh(leafGeo, leafMat);
      blade.position.set(Math.cos(a) * (ring === 0 ? 0.065 : 0.025), 0.26 + ring * 0.03, Math.sin(a) * (ring === 0 ? 0.065 : 0.025));
      blade.rotation.set(Math.sin(a) * (ring === 0 ? 0.55 : 0.25), -a, -Math.cos(a) * (ring === 0 ? 0.55 : 0.25));
      blade.castShadow = true;
      group.add(blade);
    }
  }
  group.scale.setScalar(scale);
  return group;
}

/* ── Classic Sculpted Gold Trophy Cup ── */
function createGoldTrophy(goldMat, darkBaseMat, registerGeo) {
  const group = new THREE.Group();

  // Dark walnut pedestal base
  const baseGeo = new RoundedBoxGeometry(0.46, 0.14, 0.34, 3, 0.025);
  registerGeo(baseGeo);
  const base = new THREE.Mesh(baseGeo, darkBaseMat);
  base.position.y = 0.07;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const collarGeo = new RoundedBoxGeometry(0.36, 0.055, 0.28, 3, 0.015);
  registerGeo(collarGeo);
  const collar = new THREE.Mesh(collarGeo, goldMat);
  collar.position.y = 0.165;
  collar.castShadow = true;
  group.add(collar);

  // Lathed cup body + stem
  const pts = [
    new THREE.Vector2(0.0, 0.19),
    new THREE.Vector2(0.11, 0.19),
    new THREE.Vector2(0.06, 0.28),
    new THREE.Vector2(0.04, 0.39),
    new THREE.Vector2(0.09, 0.45),
    new THREE.Vector2(0.17, 0.55),
    new THREE.Vector2(0.22, 0.72),
    new THREE.Vector2(0.255, 0.87),
    new THREE.Vector2(0.24, 0.89),
    new THREE.Vector2(0.21, 0.87),
    new THREE.Vector2(0.16, 0.62),
    new THREE.Vector2(0.0, 0.52),
  ];
  const cupGeo = new THREE.LatheGeometry(pts, 32);
  registerGeo(cupGeo);
  const cup = new THREE.Mesh(cupGeo, goldMat);
  cup.castShadow = true;
  cup.receiveShadow = true;
  group.add(cup);

  // Side scroll handles
  [-1, 1].forEach((side) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.23, 0.83, 0),
      new THREE.Vector3(side * 0.34, 0.79, 0),
      new THREE.Vector3(side * 0.33, 0.61, 0),
      new THREE.Vector3(side * 0.17, 0.52, 0),
    ]);
    const hGeo = new THREE.TubeGeometry(curve, 18, 0.022, 10, false);
    registerGeo(hGeo);
    const handle = new THREE.Mesh(hGeo, goldMat);
    handle.castShadow = true;
    group.add(handle);
  });

  return group;
}

export default function ProblemSolvingDiorama3D({
  shouldAnimate = false,
  isActive = true,
  replayKey = 0,
  onTimelineComplete,
}) {
  const mountRef = useRef(null);
  const shouldAnimateRef = useRef(shouldAnimate);
  const isActiveRef = useRef(isActive);
  const replaySignalRef = useRef(replayKey);
  const timelineTimeRef = useRef(0);
  const lastFrameNowRef = useRef(null);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onTimelineComplete);
  const [webglFallback, setWebglFallback] = useState(false);

  useEffect(() => {
    onCompleteRef.current = onTimelineComplete;
  }, [onTimelineComplete]);

  useEffect(() => {
    isActiveRef.current = isActive;
    if (isActive) {
      // Reset frame clock on re-entry so dt never spikes after pause
      lastFrameNowRef.current = null;
    }
  }, [isActive]);

  useEffect(() => {
    if (shouldAnimate && !shouldAnimateRef.current) {
      shouldAnimateRef.current = true;
      timelineTimeRef.current = 0;
      lastFrameNowRef.current = null;
      completedRef.current = false;
    } else if (!shouldAnimate && shouldAnimateRef.current) {
      shouldAnimateRef.current = false;
      timelineTimeRef.current = 0;
      lastFrameNowRef.current = null;
      completedRef.current = false;
    }
  }, [shouldAnimate]);

  useEffect(() => {
    if (replayKey !== replaySignalRef.current) {
      replaySignalRef.current = replayKey;
      shouldAnimateRef.current = true;
      timelineTimeRef.current = 0;
      lastFrameNowRef.current = null;
      completedRef.current = false;
    }
  }, [replayKey]);

  useEffect(() => {
    if (!supportsWebGL()) {
      setWebglFallback(true);
      return;
    }
    const container = mountRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 768;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();

    // Camera framed straight-on with subtle studio perspective
    const camera = new THREE.PerspectiveCamera(29, width / height, 0.1, 80);
    const updateCameraForAspect = (w, h) => {
      const aspect = w / Math.max(1, h);
      camera.aspect = aspect;
      // Keep entire diorama nicely positioned to the right of the left editorial column on desktop
      if (aspect >= 1.55) {
        camera.position.set(0.35, 2.55, 13.8);
        camera.lookAt(0.35, 2.28, 0);
      } else if (aspect >= 1.15) {
        camera.position.set(0.85, 2.6, 15.8);
        camera.lookAt(0.85, 2.28, 0);
      } else {
        camera.position.set(1.6, 2.75, 19.5);
        camera.lookAt(1.6, 2.32, 0);
      }
      camera.updateProjectionMatrix();
    };
    updateCameraForAspect(width, height);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.35 : 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.localClippingEnabled = true;
    container.appendChild(renderer.domElement);

    // Subtle warm studio IBL for realistic brushed gold/bronze reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.36;

    // Resource tracking for clean disposal
    const geometries = [];
    const materials = [];
    const textures = [];
    const registerGeo = (g) => {
      geometries.push(g);
      return g;
    };
    const registerMat = (m) => {
      materials.push(m);
      return m;
    };
    const registerTex = (t) => {
      textures.push(t);
      return t;
    };

    /* ── Studio Lighting (Top-Left Warm Key + Gentle Hemisphere Fill) ── */
    const hemiLight = new THREE.HemisphereLight(0xfff5e8, 0xb88b68, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe4c4, 1.55);
    keyLight.position.set(-7.5, 9.8, 7.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 30;
    keyLight.shadow.camera.left = -9;
    keyLight.shadow.camera.right = 10;
    keyLight.shadow.camera.top = 8;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.00045;
    keyLight.shadow.normalBias = 0.025;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xfff0dc, 0.42);
    fillLight.position.set(7.5, 4.2, 5.5);
    scene.add(fillLight);

    // Warm golden alcove point light
    const alcoveLight = new THREE.PointLight(0xffcf88, 1.65, 6.8, 1.6);
    alcoveLight.position.set(1.15, 4.05, 0.35);
    scene.add(alcoveLight);

    /* ── Procedural PBR Textures & Materials ── */
    const creamPBR = createLimewashTextures({
      baseRgb: [238, 226, 210],
      mottleStrength: 10,
      repeat: 1.5,
      seed: 101,
      baseRoughness: 0.88,
    });
    const daisPBR = createLimewashTextures({
      baseRgb: [234, 221, 203],
      mottleStrength: 9,
      repeat: 2.2,
      seed: 151,
      baseRoughness: 0.9,
    });
    const terraPBR = createTerracottaTextures(1.4, 202);
    const oakPBR = createHoneyOakTextures({
      baseHex: '#C28A56',
      grainHex: '#84502A',
      vertical: true,
      seed: 303,
    });
    const oakHorizPBR = createHoneyOakTextures({
      baseHex: '#C89260',
      grainHex: '#8D5830',
      vertical: false,
      seed: 308,
    });
    [
      creamPBR.map, creamPBR.bumpMap, creamPBR.roughnessMap,
      daisPBR.map, daisPBR.bumpMap, daisPBR.roughnessMap,
      terraPBR.map, terraPBR.bumpMap, terraPBR.roughnessMap,
      oakPBR.map, oakPBR.bumpMap, oakPBR.roughnessMap,
      oakHorizPBR.map, oakHorizPBR.bumpMap, oakHorizPBR.roughnessMap,
    ].forEach(registerTex);

    const wallTex = registerTex(createStudioWallTexture());
    const shadowTex = registerTex(createSoftShadowTexture(0.32));
    const sparkleTex = registerTex(createSparkleSpriteTexture());
    const dustTex = registerTex(createDustSpriteTexture());

    const creamMat = registerMat(
      new THREE.MeshStandardMaterial({
        map: creamPBR.map,
        bumpMap: creamPBR.bumpMap,
        bumpScale: 0.012,
        roughnessMap: creamPBR.roughnessMap,
        roughness: 0.92,
        metalness: 0.0,
      })
    );

    const daisMat = registerMat(
      new THREE.MeshStandardMaterial({
        map: daisPBR.map,
        bumpMap: daisPBR.bumpMap,
        bumpScale: 0.01,
        roughnessMap: daisPBR.roughnessMap,
        roughness: 0.93,
        metalness: 0.0,
      })
    );

    const terraMat = registerMat(
      new THREE.MeshStandardMaterial({
        map: terraPBR.map,
        bumpMap: terraPBR.bumpMap,
        bumpScale: 0.022,
        roughnessMap: terraPBR.roughnessMap,
        roughness: 0.91,
        metalness: 0.0,
      })
    );

    const oakMat = registerMat(
      new THREE.MeshStandardMaterial({
        map: oakPBR.map,
        bumpMap: oakPBR.bumpMap,
        bumpScale: 0.018,
        roughnessMap: oakPBR.roughnessMap,
        roughness: 0.72,
        metalness: 0.02,
      })
    );

    const oakSillMat = registerMat(
      new THREE.MeshStandardMaterial({
        map: oakHorizPBR.map,
        bumpMap: oakHorizPBR.bumpMap,
        bumpScale: 0.015,
        roughnessMap: oakHorizPBR.roughnessMap,
        roughness: 0.68,
        metalness: 0.02,
      })
    );

    const goldMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0xe6be68,
        roughness: 0.24,
        metalness: 0.9,
      })
    );

    const walnutMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0x5c3c27,
        roughness: 0.56,
        metalness: 0.05,
      })
    );

    const leafDarkMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0x4d7144,
        roughness: 0.62,
        side: THREE.DoubleSide,
      })
    );

    const leafLightMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0x6c9157,
        roughness: 0.58,
        side: THREE.DoubleSide,
      })
    );

    const soilMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0x4a3425,
        roughness: 0.96,
      })
    );

    /* ════════════════════════════════════════════════════════════════
       STUDIO BACKDROP WALL & FLOOR
       ════════════════════════════════════════════════════════════════ */
    const floorGeo = registerGeo(new THREE.PlaneGeometry(42, 22));
    const floorMat = registerMat(
      new THREE.MeshStandardMaterial({
        map: daisPBR.map,
        color: 0xf4eadc,
        roughness: 0.94,
        metalness: 0.0,
      })
    );
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = true;
    scene.add(floor);

    const backWallGeo = registerGeo(new THREE.PlaneGeometry(36, 15));
    const backWallMat = registerMat(
      new THREE.MeshStandardMaterial({
        map: wallTex,
        roughness: 0.96,
        metalness: 0.0,
      })
    );
    const backWall = new THREE.Mesh(backWallGeo, backWallMat);
    backWall.position.set(0.5, 6.2, -1.65);
    backWall.receiveShadow = true;
    scene.add(backWall);

    /* ════════════════════════════════════════════════════════════════
       2. STATIC ARCHITECTURAL SHELL (Always present before scroll!)
       ════════════════════════════════════════════════════════════════ */
    const diorama = new THREE.Group();
    scene.add(diorama);

    // Wide beveled oval/stadium cream limewash dais
    const daisShape = createStadiumShape(10.65, 3.0);
    const daisGeo = registerGeo(
      new THREE.ExtrudeGeometry(daisShape, {
        depth: 0.24,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.05,
        bevelSegments: 4,
        curveSegments: 32,
      })
    );
    daisGeo.rotateX(Math.PI / 2);
    const dais = new THREE.Mesh(daisGeo, daisMat);
    dais.position.set(1.85, 0.28, 0.08);
    dais.castShadow = true;
    dais.receiveShadow = true;
    diorama.add(dais);
    const DAIS_TOP = 0.28;

    // ── LEFT WING: Curved Matte Terracotta Monolith Pillar ──
    const pillarShape = createStadiumShape(2.48, 1.15);
    const pillarGeo = registerGeo(
      new THREE.ExtrudeGeometry(pillarShape, {
        depth: 2.74,
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.04,
        bevelSegments: 4,
        curveSegments: 32,
      })
    );
    pillarGeo.rotateX(Math.PI / 2);
    const pillar = new THREE.Mesh(pillarGeo, terraMat);
    pillar.position.set(-1.58, DAIS_TOP + 2.8, 0.04);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    diorama.add(pillar);
    const PILLAR_TOP = DAIS_TOP + 2.85; // ~3.13

    // Two curved white/cream base steps wrapping pillar front edge
    const lStep1Shape = createStadiumShape(2.35, 0.92);
    const lStep1Geo = registerGeo(
      new THREE.ExtrudeGeometry(lStep1Shape, {
        depth: 0.16,
        bevelEnabled: true,
        bevelThickness: 0.025,
        bevelSize: 0.025,
        bevelSegments: 3,
        curveSegments: 24,
      })
    );
    lStep1Geo.rotateX(Math.PI / 2);
    const lStep1 = new THREE.Mesh(lStep1Geo, creamMat);
    lStep1.position.set(-1.25, DAIS_TOP + 0.18, 0.62);
    lStep1.castShadow = true;
    lStep1.receiveShadow = true;
    diorama.add(lStep1);

    const lStep2Shape = createStadiumShape(2.05, 0.72);
    const lStep2Geo = registerGeo(
      new THREE.ExtrudeGeometry(lStep2Shape, {
        depth: 0.14,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.02,
        bevelSegments: 3,
        curveSegments: 24,
      })
    );
    lStep2Geo.rotateX(Math.PI / 2);
    const lStep2 = new THREE.Mesh(lStep2Geo, creamMat);
    lStep2.position.set(-1.25, DAIS_TOP + 0.34, 0.48);
    lStep2.castShadow = true;
    lStep2.receiveShadow = true;
    diorama.add(lStep2);

    // Blank beveled cream plaster plaque frame seated flush on top
    const plaqueGroup = new THREE.Group();
    plaqueGroup.position.set(-1.82, PILLAR_TOP, 0.12);
    diorama.add(plaqueGroup);

    const plaqueBaseGeo = registerGeo(new RoundedBoxGeometry(1.52, 0.12, 0.34, 3, 0.02));
    const plaqueBase = new THREE.Mesh(plaqueBaseGeo, creamMat);
    plaqueBase.position.y = 0.06;
    plaqueBase.castShadow = true;
    plaqueBase.receiveShadow = true;
    plaqueGroup.add(plaqueBase);

    const plaqueBodyGeo = registerGeo(new RoundedBoxGeometry(1.42, 0.74, 0.12, 3, 0.025));
    const plaqueBody = new THREE.Mesh(plaqueBodyGeo, creamMat);
    plaqueBody.position.y = 0.46;
    plaqueBody.castShadow = true;
    plaqueBody.receiveShadow = true;
    plaqueGroup.add(plaqueBody);

    // Recessed inner cream face for rating text
    const plaquePainter = createPlaqueTextPainter();
    registerTex(plaquePainter.texture);
    const plaqueTextGeo = registerGeo(new THREE.PlaneGeometry(1.3, 0.64));
    const plaqueTextMat = registerMat(
      new THREE.MeshBasicMaterial({
        map: plaquePainter.texture,
        transparent: true,
        depthWrite: false,
      })
    );
    const plaqueTextMesh = new THREE.Mesh(plaqueTextGeo, plaqueTextMat);
    plaqueTextMesh.position.set(0, 0.46, 0.064);
    plaqueGroup.add(plaqueTextMesh);

    // Trailing green pothos/ivy plant cascading down upper-left corner of pillar
    const trailingPlant = createTrailingPlant(
      creamMat,
      soilMat,
      leafDarkMat,
      leafLightMat,
      registerGeo
    );
    trailingPlant.position.set(-2.68, PILLAR_TOP, 0.25);
    diorama.add(trailingPlant);

    // Terracotta wall stats inscription overlay (starts completely blank!)
    const wallStatsPainter = createWallStatsPainter();
    registerTex(wallStatsPainter.texture);
    const wallStatsGeo = registerGeo(new THREE.PlaneGeometry(1.88, 2.25));
    const wallStatsMat = registerMat(
      new THREE.MeshBasicMaterial({
        map: wallStatsPainter.texture,
        transparent: true,
        depthWrite: false,
      })
    );
    const wallStatsMesh = new THREE.Mesh(wallStatsGeo, wallStatsMat);
    wallStatsMesh.position.set(-1.62, DAIS_TOP + 1.56, 0.665);
    diorama.add(wallStatsMesh);

    // Bottom-left grounded vignette beside the curved dais (floor y = 0)
    const floorSucculent = createSucculent(creamMat, soilMat, leafLightMat, 1.35, registerGeo);
    floorSucculent.position.set(-3.12, DAIS_TOP, 0.85);
    diorama.add(floorSucculent);

    // Miniature matte terracotta coffee mug sitting flush beside succulent
    const mugGroup = new THREE.Group();
    const mugGeo = registerGeo(new THREE.CylinderGeometry(0.145, 0.13, 0.26, 24));
    const mugBody = new THREE.Mesh(mugGeo, terraMat);
    mugBody.position.y = 0.13;
    mugBody.castShadow = true;
    mugBody.receiveShadow = true;
    mugGroup.add(mugBody);
    const mugHandleGeo = registerGeo(new THREE.TorusGeometry(0.075, 0.02, 10, 18, Math.PI * 1.15));
    const mugHandle = new THREE.Mesh(mugHandleGeo, terraMat);
    mugHandle.position.set(0.135, 0.135, 0);
    mugHandle.rotation.z = -Math.PI * 0.57;
    mugGroup.add(mugHandle);
    mugGroup.position.set(-2.65, DAIS_TOP, 0.96);
    diorama.add(mugGroup);

    // ── CENTER WING: Rounded Cream Plaster Arched Alcove + Fluted Honey-Oak Slats ──
    const ALCOVE_X = 1.12;
    const ALCOVE_Z = -0.34;
    const innerHalfW = 1.38;
    const outerHalfW = 1.66;
    const straightH = 2.95;

    const archShape = new THREE.Shape();
    archShape.moveTo(-outerHalfW, 0);
    archShape.lineTo(outerHalfW, 0);
    archShape.lineTo(outerHalfW, straightH);
    archShape.absarc(0, straightH, outerHalfW, 0, Math.PI, false);
    archShape.lineTo(-outerHalfW, 0);

    const archHole = new THREE.Path();
    archHole.moveTo(-innerHalfW, 0.34);
    archHole.lineTo(innerHalfW, 0.34);
    archHole.lineTo(innerHalfW, straightH);
    archHole.absarc(0, straightH, innerHalfW, 0, Math.PI, false);
    archHole.lineTo(-innerHalfW, 0.34);
    archShape.holes.push(archHole);

    const archGeo = registerGeo(
      new THREE.ExtrudeGeometry(archShape, {
        depth: 0.72,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.035,
        bevelSegments: 4,
        curveSegments: 36,
      })
    );
    const archMesh = new THREE.Mesh(archGeo, creamMat);
    archMesh.position.set(ALCOVE_X, DAIS_TOP, ALCOVE_Z - 0.36);
    archMesh.castShadow = true;
    archMesh.receiveShadow = true;
    diorama.add(archMesh);

    // Back solid honey-oak panel inside alcove
    const backArchShape = new THREE.Shape();
    backArchShape.moveTo(-innerHalfW - 0.04, 0.2);
    backArchShape.lineTo(innerHalfW + 0.04, 0.2);
    backArchShape.lineTo(innerHalfW + 0.04, straightH);
    backArchShape.absarc(0, straightH, innerHalfW + 0.04, 0, Math.PI, false);
    backArchShape.lineTo(-innerHalfW - 0.04, 0.2);
    const backPanelGeo = registerGeo(new THREE.ShapeGeometry(backArchShape, 32));
    const backPanel = new THREE.Mesh(backPanelGeo, walnutMat);
    backPanel.position.set(ALCOVE_X, DAIS_TOP, ALCOVE_Z - 0.34);
    backPanel.receiveShadow = true;
    diorama.add(backPanel);

    // Vertical fluted honey-oak slats inside the arched alcove
    const slatCount = 23;
    const slatRadius = 0.056;
    const slatGeo = registerGeo(new THREE.CylinderGeometry(slatRadius, slatRadius, 1, 10));
    for (let i = 0; i < slatCount; i++) {
      const f = (i / (slatCount - 1)) * 2 - 1;
      const sx = f * (innerHalfW - 0.07);
      const archCeilingY =
        straightH + Math.sqrt(Math.max(0, innerHalfW * innerHalfW - sx * sx));
      const h = Math.max(0.4, archCeilingY - 0.3);
      const slat = new THREE.Mesh(slatGeo, oakMat);
      slat.scale.set(1, h, 0.65);
      slat.position.set(ALCOVE_X + sx, DAIS_TOP + 0.3 + h / 2, ALCOVE_Z - 0.305);
      slat.castShadow = true;
      slat.receiveShadow = true;
      diorama.add(slat);
    }

    // Bottom honey-oak sill ledge
    const sillGeo = registerGeo(new RoundedBoxGeometry(2.8, 0.14, 0.72, 2, 0.015));
    const sill = new THREE.Mesh(sillGeo, oakSillMat);
    sill.position.set(ALCOVE_X, DAIS_TOP + 0.34, ALCOVE_Z);
    sill.castShadow = true;
    sill.receiveShadow = true;
    diorama.add(sill);
    const SILL_TOP = DAIS_TOP + 0.41;

    // Permanent floor ledge props on bottom oak sill
    // Left: two miniature matte cream vases
    const vase1Pts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.08, 0),
      new THREE.Vector2(0.14, 0.18),
      new THREE.Vector2(0.085, 0.36),
      new THREE.Vector2(0.055, 0.48),
      new THREE.Vector2(0.068, 0.5),
    ];
    const vase1Geo = registerGeo(new THREE.LatheGeometry(vase1Pts, 20));
    const vase1 = new THREE.Mesh(vase1Geo, creamMat);
    vase1.position.set(ALCOVE_X - 1.02, SILL_TOP, ALCOVE_Z + 0.05);
    vase1.castShadow = true;
    diorama.add(vase1);

    const vase2Pts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.075, 0),
      new THREE.Vector2(0.135, 0.14),
      new THREE.Vector2(0.09, 0.25),
      new THREE.Vector2(0.055, 0.31),
    ];
    const vase2Geo = registerGeo(new THREE.LatheGeometry(vase2Pts, 20));
    const vase2 = new THREE.Mesh(vase2Geo, creamMat);
    vase2.position.set(ALCOVE_X - 0.73, SILL_TOP, ALCOVE_Z + 0.12);
    vase2.castShadow = true;
    diorama.add(vase2);

    // Right: small terracotta succulent + two tiny wooden cube/arch ornaments
    const sillSucculent = createSucculent(terraMat, soilMat, leafDarkMat, 0.85, registerGeo);
    sillSucculent.position.set(ALCOVE_X + 0.56, SILL_TOP, ALCOVE_Z + 0.08);
    diorama.add(sillSucculent);

    const tinyCubeGeo = registerGeo(new RoundedBoxGeometry(0.22, 0.22, 0.18, 2, 0.02));
    const tinyCube = new THREE.Mesh(tinyCubeGeo, oakMat);
    tinyCube.position.set(ALCOVE_X + 0.86, SILL_TOP + 0.11, ALCOVE_Z + 0.12);
    tinyCube.castShadow = true;
    diorama.add(tinyCube);

    const tinyBlockGeo = registerGeo(new RoundedBoxGeometry(0.2, 0.36, 0.18, 2, 0.025));
    const tinyBlock = new THREE.Mesh(tinyBlockGeo, oakSillMat);
    tinyBlock.position.set(ALCOVE_X + 1.07, SILL_TOP + 0.18, ALCOVE_Z + 0.06);
    tinyBlock.castShadow = true;
    diorama.add(tinyBlock);

    // Warm recessed pin-light + golden light cone inside arch ceiling
    const pinGeo = registerGeo(new THREE.CircleGeometry(0.07, 16));
    const pinMat = registerMat(new THREE.MeshBasicMaterial({ color: 0xfff0c8 }));
    const pin = new THREE.Mesh(pinGeo, pinMat);
    pin.rotation.x = Math.PI / 2;
    pin.position.set(ALCOVE_X, DAIS_TOP + straightH + innerHalfW - 0.04, ALCOVE_Z + 0.02);
    diorama.add(pin);

    const coneGeo = registerGeo(new THREE.ConeGeometry(1.18, 2.55, 24, 1, true));
    const coneMat = registerMat(
      new THREE.MeshBasicMaterial({
        color: 0xffd996,
        transparent: true,
        opacity: 0.08,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.set(ALCOVE_X, DAIS_TOP + straightH + innerHalfW - 1.32, ALCOVE_Z + 0.02);
    diorama.add(cone);

    // Two empty crisp cream display shelves
    const SHELF_TOP_Y = DAIS_TOP + 2.38; // ~2.66
    const SHELF_BOT_Y = DAIS_TOP + 1.34; // ~1.62
    const shelfGeo = registerGeo(new RoundedBoxGeometry(2.74, 0.11, 0.62, 2, 0.014));
    [SHELF_TOP_Y, SHELF_BOT_Y].forEach((sy) => {
      const shelf = new THREE.Mesh(shelfGeo, creamMat);
      shelf.position.set(ALCOVE_X, sy - 0.055, ALCOVE_Z + 0.02);
      shelf.castShadow = true;
      shelf.receiveShadow = true;
      diorama.add(shelf);
    });

    // ── RIGHT WING: Thick Rounded Cream Plaster Monolith Wall + 3 Curved Steps ──
    const RIGHT_X = 4.42;
    const RIGHT_Z = -0.34;
    const rightWallShape = createRoundedTopShape(3.58, 4.02, 0.56, 0.08);
    const rightWallGeo = registerGeo(
      new THREE.ExtrudeGeometry(rightWallShape, {
        depth: 0.42,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.035,
        bevelSegments: 4,
        curveSegments: 28,
      })
    );
    const rightWall = new THREE.Mesh(rightWallGeo, creamMat);
    rightWall.position.set(RIGHT_X, DAIS_TOP, RIGHT_Z - 0.21);
    rightWall.castShadow = true;
    rightWall.receiveShadow = true;
    diorama.add(rightWall);

    // Three curved cream plaster steps along the lower front of the right monolith
    const rSteps = [
      { w: 3.45, d: 1.55, h: 0.15, z: 0.48 },
      { w: 3.22, d: 1.18, h: 0.15, z: 0.3 },
      { w: 2.98, d: 0.84, h: 0.15, z: 0.14 },
    ];
    let stepAccumY = DAIS_TOP;
    rSteps.forEach((s) => {
      const stShape = createStadiumShape(s.w, s.d);
      const stGeo = registerGeo(
        new THREE.ExtrudeGeometry(stShape, {
          depth: s.h - 0.02,
          bevelEnabled: true,
          bevelThickness: 0.02,
          bevelSize: 0.025,
          bevelSegments: 3,
          curveSegments: 24,
        })
      );
      stGeo.rotateX(Math.PI / 2);
      const stepMesh = new THREE.Mesh(stGeo, creamMat);
      stepMesh.position.set(RIGHT_X - 0.12, stepAccumY + s.h, s.z);
      stepMesh.castShadow = true;
      stepMesh.receiveShadow = true;
      diorama.add(stepMesh);
      stepAccumY += s.h;
    });
    const STEP_TOP_Y = stepAccumY; // ~0.73

    /* ════════════════════════════════════════════════════════════════
       3. ANIMATED PROPS (Hidden / Blank Until Scroll Trigger!)
       ════════════════════════════════════════════════════════════════ */

    // ── A. Gold Trophy Cup + Swirling Golden Dust-Mote Ribbon ──
    const trophyRestY = PILLAR_TOP;
    const trophyGroup = createGoldTrophy(goldMat, walnutMat, registerGeo);
    trophyGroup.position.set(-0.78, trophyRestY - 0.35, 0.16);
    trophyGroup.visible = false;
    diorama.add(trophyGroup);

    const trophyShadowGeo = registerGeo(new THREE.PlaneGeometry(0.95, 0.65));
    const trophyShadowMat = registerMat(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    const trophyShadow = new THREE.Mesh(trophyShadowGeo, trophyShadowMat);
    trophyShadow.rotation.x = -Math.PI / 2;
    trophyShadow.position.set(-0.78, PILLAR_TOP + 0.006, 0.16);
    diorama.add(trophyShadow);

    const TROPHY_MOTES = 26;
    const trophyMotePos = new Float32Array(TROPHY_MOTES * 3);
    const trophyMoteGeo = registerGeo(new THREE.BufferGeometry());
    trophyMoteGeo.setAttribute('position', new THREE.BufferAttribute(trophyMotePos, 3));
    const trophyMoteMat = registerMat(
      new THREE.PointsMaterial({
        map: sparkleTex,
        color: 0xffe0a3,
        size: 0.16,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const trophyMotes = new THREE.Points(trophyMoteGeo, trophyMoteMat);
    diorama.add(trophyMotes);

    // ── B. 6 Collector Badges & Honey-Oak Easel Stands (Shelf-Clipped!) ──
    const clipTopShelf = new THREE.Plane(new THREE.Vector3(0, 1, 0), -SHELF_TOP_Y);
    const clipBotShelf = new THREE.Plane(new THREE.Vector3(0, 1, 0), -SHELF_BOT_Y);

    const hexShape = new THREE.Shape();
    const hexR = 0.32;
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 3;
      const hx = Math.cos(a) * hexR;
      const hy = Math.sin(a) * hexR;
      if (i === 0) hexShape.moveTo(hx, hy);
      else hexShape.lineTo(hx, hy);
    }
    hexShape.closePath();

    const hexBodyGeo = registerGeo(
      new THREE.ExtrudeGeometry(hexShape, {
        depth: 0.048,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.01,
        bevelSegments: 2,
      })
    );
    hexBodyGeo.translate(0, 0, -0.024);

    // Full rounded-hex medallion face using crisp transparent 512x512 PNG
    const hexFaceGeo = registerGeo(new THREE.PlaneGeometry(hexR * 2.1, hexR * 2.1));

    const easelBaseGeo = registerGeo(new RoundedBoxGeometry(0.46, 0.065, 0.24, 2, 0.012));
    const easelSlotGeo = registerGeo(new RoundedBoxGeometry(0.36, 0.055, 0.14, 2, 0.01));
    const sheenGeo = registerGeo(new THREE.PlaneGeometry(0.16, 0.72));

    const badgeEntries = BADGE_DEFS.map((def, idx) => {
      const isTop = idx < 3;
      const col = idx % 3;
      const bx = ALCOVE_X + (col - 1) * 0.86;
      const shelfY = isTop ? SHELF_TOP_Y : SHELF_BOT_Y;
      const bz = ALCOVE_Z + 0.08;
      const clipPlane = isTop ? clipTopShelf : clipBotShelf;

      // Shelf-clipped honey-oak easel stand
      const standMat = registerMat(
        new THREE.MeshStandardMaterial({
          map: oakHorizPBR.map,
          bumpMap: oakHorizPBR.bumpMap,
          bumpScale: 0.012,
          roughness: 0.7,
          clippingPlanes: [clipPlane],
        })
      );
      const standGroup = new THREE.Group();
      const sBase = new THREE.Mesh(easelBaseGeo, standMat);
      sBase.position.y = 0.032;
      sBase.castShadow = true;
      sBase.receiveShadow = true;
      standGroup.add(sBase);
      const sSlot = new THREE.Mesh(easelSlotGeo, standMat);
      sSlot.position.set(0, 0.075, -0.01);
      standGroup.add(sSlot);
      standGroup.position.set(bx, shelfY - 0.18, bz);
      standGroup.visible = false;
      diorama.add(standGroup);

      // Hexagonal beveled medallion
      const badgeGroup = new THREE.Group();
      const rimMat = registerMat(
        new THREE.MeshStandardMaterial({
          color: def.rimColor,
          roughness: 0.28,
          metalness: 0.82,
        })
      );
      const bodyMesh = new THREE.Mesh(hexBodyGeo, rimMat);
      bodyMesh.castShadow = true;
      badgeGroup.add(bodyMesh);

      const faceTex = registerTex(createBadgeTexture(def));
      const faceMat = registerMat(
        new THREE.MeshStandardMaterial({
          map: faceTex,
          roughness: def.isHackerRank ? 0.32 : 0.25,
          metalness: def.isHackerRank ? 0.52 : 0.24,
          transparent: true,
          alphaTest: 0.08,
        })
      );
      const faceFront = new THREE.Mesh(hexFaceGeo, faceMat);
      faceFront.position.z = 0.04;
      badgeGroup.add(faceFront);

      // Matching rear face so 360° hover Y-axis spin looks complete from both sides
      const faceBack = new THREE.Mesh(hexFaceGeo, faceMat);
      faceBack.position.z = -0.04;
      faceBack.rotation.y = Math.PI;
      badgeGroup.add(faceBack);

      // Specular metallic sheen sweep plane (masked tightly over medallion)
      const sheenMat = registerMat(
        new THREE.MeshBasicMaterial({
          color: 0xfff6dd,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      const sheenMesh = new THREE.Mesh(sheenGeo, sheenMat);
      sheenMesh.position.set(-0.34, 0, 0.044);
      sheenMesh.rotation.z = -0.45;
      badgeGroup.add(sheenMesh);

      // 5-star ripple glint dots specifically for HackerRank medal
      let starGlints = null;
      if (def.isHackerRank) {
        starGlints = [];
        const glintMat = registerMat(
          new THREE.MeshBasicMaterial({
            map: sparkleTex,
            color: 0xfff4c4,
            transparent: true,
            opacity: 0,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        );
        const glintGeo = registerGeo(new THREE.PlaneGeometry(0.11, 0.11));
        for (let s = 0; s < 5; s++) {
          const gm = new THREE.Mesh(glintGeo, glintMat.clone());
          registerMat(gm.material);
          gm.position.set((s - 2) * 0.056, -0.125, 0.049);
          badgeGroup.add(gm);
          starGlints.push(gm);
        }
      }

      const restY = shelfY + 0.41;
      badgeGroup.position.set(bx, restY, bz);
      badgeGroup.visible = false;
      diorama.add(badgeGroup);

      // Shimmer puff particles behind each badge
      const MOTE_COUNT = 14;
      const motePos = new Float32Array(MOTE_COUNT * 3);
      const moteSeeds = Array.from({ length: MOTE_COUNT }, (_, m) => ({
        angle: (m / MOTE_COUNT) * Math.PI * 2 + m * 0.3,
        speed: 0.25 + ((m * 17) % 10) * 0.045,
        rise: 0.25 + ((m * 29) % 10) * 0.05,
      }));
      const moteGeo = registerGeo(new THREE.BufferGeometry());
      moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
      const moteMat = registerMat(
        new THREE.PointsMaterial({
          map: sparkleTex,
          color: 0xffe4b0,
          size: 0.11,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      const motePoints = new THREE.Points(moteGeo, moteMat);
      diorama.add(motePoints);

      return {
        def,
        idx,
        bx,
        bz,
        shelfY,
        restY,
        standGroup,
        badgeGroup,
        sheenMesh,
        sheenMat,
        starGlints,
        motePos,
        moteSeeds,
        moteGeo,
        moteMat,
        hoverAmount: 0,
        spinAngle: 0,
      };
    });

    // ── C. Two Sculpted 3D Matte-Ceramic Donut Charts (Right Wall Upper Face) ──
    const DONUT_Z = RIGHT_Z + 0.285;
    const DONUT_R = 0.5;
    const DONUT_TUBE = 0.095;
    const DONUT_Y = DAIS_TOP + 2.74;

    const buildDonutChart = (cfg) => {
      const group = new THREE.Group();
      group.position.set(cfg.x, DONUT_Y, DONUT_Z);
      diorama.add(group);

      // 1. Subtle recessed circular backing groove seated cleanly BEHIND the colored ceramic ring
      const grooveGeo = registerGeo(
        createOrderedArcTorus(DONUT_R, DONUT_TUBE + 0.014, 14, 72, Math.PI / 2, Math.PI * 2)
      );
      const grooveMat = registerMat(
        new THREE.MeshStandardMaterial({
          color: 0xd8c5b0,
          roughness: 0.94,
          metalness: 0,
        })
      );
      const grooveMesh = new THREE.Mesh(grooveGeo, grooveMat);
      grooveMesh.position.z = -0.072;
      grooveGeo.setDrawRange(0, 0);
      group.add(grooveMesh);

      // 2. Vibrant ceramic arc segments (clockwise from 12 o'clock)
      let startAngle = Math.PI / 2;
      const capGeo = registerGeo(new THREE.SphereGeometry(DONUT_TUBE * 0.99, 16, 16));
      const segments = cfg.segments.map((s) => {
        const arcRad = (s.value / cfg.total) * Math.PI * 2;
        const tubSegs = Math.max(8, Math.round((arcRad / (Math.PI * 2)) * 96));
        const segGeo = registerGeo(
          createOrderedArcTorus(DONUT_R, DONUT_TUBE, 20, tubSegs, startAngle, arcRad)
        );
        segGeo.setDrawRange(0, 0);

        const segMat = registerMat(
          new THREE.MeshStandardMaterial({
            color: s.color,
            roughness: 0.34,
            metalness: 0.05,
          })
        );
        const segMesh = new THREE.Mesh(segGeo, segMat);
        segMesh.castShadow = true;
        segMesh.receiveShadow = true;
        group.add(segMesh);

        const capMesh = new THREE.Mesh(capGeo, segMat);
        capMesh.visible = false;
        group.add(capMesh);

        const entry = {
          ...s,
          startAngle,
          arcRad,
          tubSegs,
          radialSegs: 20,
          segGeo,
          capMesh,
        };
        startAngle -= arcRad;
        return entry;
      });

      // 3. Center counter + crisp high-contrast top legend pill painter
      const painter = createDonutLabelPainter({
        subtitle: cfg.subtitle,
        header: cfg.header,
        segments: cfg.segments.map((s) => ({
          label: s.shortLabel || s.name,
          value: s.value,
          hex: `#${s.color.toString(16).padStart(6, '0')}`,
        })),
      });
      registerTex(painter.texture);
      const labelGeo = registerGeo(new THREE.PlaneGeometry(1.56, 1.56));
      const labelMat = registerMat(
        new THREE.MeshBasicMaterial({
          map: painter.texture,
          transparent: true,
          depthWrite: false,
        })
      );
      const labelMesh = new THREE.Mesh(labelGeo, labelMat);
      labelMesh.position.set(0, 0.14, 0.125);
      group.add(labelMesh);

      return { cfg, group, grooveGeo, segments, painter, hoverAmount: 0, baseY: DONUT_Y, baseZ: DONUT_Z };
    };

    const leftDonut = buildDonutChart({
      x: 3.55,
      total: 698,
      subtitle: 'DSA',
      header: '',
      segments: [
        { name: 'Easy', shortLabel: 'Easy', value: 381, color: 0x3b9d63 },
        { name: 'Medium', shortLabel: 'Med', value: 292, color: 0xe39432 },
        { name: 'Hard', shortLabel: 'Hard', value: 25, color: 0xd14c33 },
      ],
    });

    const rightDonut = buildDonutChart({
      x: 5.22,
      total: 266,
      subtitle: 'CP',
      header: 'Competitive Prog.',
      segments: [
        { name: 'Codechef', shortLabel: 'CC', value: 120, color: 0x37998b },
        { name: 'Codeforces', shortLabel: 'CF', value: 146, color: 0xe4a12e },
      ],
    });

    // ── D. Four Ascending 3D Topic Blocks (Terracotta Base + Honey-Oak Column) ──
    const clipStepTop = new THREE.Plane(new THREE.Vector3(0, 1, 0), -STEP_TOP_Y);
    const topicDefs = [
      { title: 'Math', value: 139, h: 1.06, x: 3.22 },
      { title: 'String', value: 114, h: 0.87, x: 3.98 },
      { title: 'Imp.', value: 74, h: 0.56, x: 4.74 },
      { title: '2-Ptr', value: 69, h: 0.53, x: 5.46 },
    ];

    const topicTerraMat = registerMat(
      new THREE.MeshStandardMaterial({
        map: terraPBR.map,
        bumpMap: terraPBR.bumpMap,
        bumpScale: 0.018,
        roughness: 0.88,
        clippingPlanes: [clipStepTop],
      })
    );

    const topicEntries = topicDefs.map((t) => {
      const baseH = t.h * 0.28;
      const oakH = t.h * 0.72;
      const tz = 0.28;

      const baseGeo = registerGeo(new RoundedBoxGeometry(0.46, baseH, 0.42, 3, 0.025));
      const baseMesh = new THREE.Mesh(baseGeo, topicTerraMat);
      baseMesh.position.set(t.x, STEP_TOP_Y - baseH * 0.55, tz);
      baseMesh.castShadow = true;
      baseMesh.receiveShadow = true;
      baseMesh.visible = false;
      diorama.add(baseMesh);

      const oakGeo = registerGeo(new RoundedBoxGeometry(0.44, oakH, 0.4, 3, 0.024));
      const oakMesh = new THREE.Mesh(oakGeo, oakMat);
      oakMesh.position.set(t.x, STEP_TOP_Y + baseH + oakH / 2 + 0.65, tz);
      oakMesh.castShadow = true;
      oakMesh.receiveShadow = true;
      oakMesh.visible = false;
      diorama.add(oakMesh);

      // Plaster dust puff particles along base/oak seam
      const DUST_N = 6;
      const dustPos = new Float32Array(DUST_N * 3);
      const dustGeo = registerGeo(new THREE.BufferGeometry());
      dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
      const dustMat = registerMat(
        new THREE.PointsMaterial({
          map: dustTex,
          color: 0xf4e6d2,
          size: 0.22,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        })
      );
      const dustPoints = new THREE.Points(dustGeo, dustMat);
      diorama.add(dustPoints);

      // Crisp floating label above top face
      const painter = createTopicLabelPainter(t.title);
      registerTex(painter.texture);
      const labelGeo = registerGeo(new THREE.PlaneGeometry(0.72, 0.42));
      const labelMat = registerMat(
        new THREE.MeshBasicMaterial({
          map: painter.texture,
          transparent: true,
          depthWrite: false,
        })
      );
      const labelMesh = new THREE.Mesh(labelGeo, labelMat);
      labelMesh.position.set(t.x, STEP_TOP_Y + t.h + 0.24, tz + 0.04);
      diorama.add(labelMesh);

      return {
        ...t,
        baseH,
        oakH,
        tz,
        baseMesh,
        oakMesh,
        dustPos,
        dustGeo,
        dustMat,
        painter,
        labelMesh,
      };
    });

    /* ════════════════════════════════════════════════════════════════
       MASTER TIMELINE APPLICATION (0.00s → 5.45s, lively unhurried pace)
       ════════════════════════════════════════════════════════════════ */
    const TOTAL_DURATION = 5.45;

    const applyDonut = (donut, t, start) => {
      const grooveP = easeOutCubic(seg(t, start, start + 0.5));
      const totalGrooveIdx = 72 * 14 * 6;
      donut.grooveGeo.setDrawRange(0, Math.floor(grooveP * totalGrooveIdx));

      const sweepP = easeInOutCubic(seg(t, start + 0.22, start + 1.65));
      const targetAngle = sweepP * Math.PI * 2;
      let accumAngle = 0;

      donut.segments.forEach((s) => {
        const localFrac = clamp01((targetAngle - accumAngle) / Math.max(0.0001, s.arcRad));
        const idxCount = Math.floor(localFrac * s.tubSegs * s.radialSegs * 6);
        s.segGeo.setDrawRange(0, idxCount);

        if (localFrac > 0.02 && localFrac < 0.995) {
          const leadAngle = s.startAngle - localFrac * s.arcRad;
          s.capMesh.visible = true;
          s.capMesh.position.set(
            Math.cos(leadAngle) * DONUT_R,
            Math.sin(leadAngle) * DONUT_R,
            0
          );
        } else {
          s.capMesh.visible = false;
        }
        accumAngle += s.arcRad;
      });

      const countVal = Math.round(donut.cfg.total * sweepP);
      const countOpacity = easeOutCubic(seg(t, start + 0.25, start + 0.62));
      const subOpacity = easeOutCubic(seg(t, start + 1.48, start + 1.88));
      donut.painter.update(countVal, countOpacity, subOpacity);
    };

    const applyTimeline = (t) => {
      // A. Left Terracotta Wall Numbers & Top Rating Plaque (0.30s - 1.95s)
      const r1 = easeOutCubic(seg(t, 0.3, 0.98));
      const r2 = easeOutCubic(seg(t, 0.62, 1.3));
      const r3 = easeOutCubic(seg(t, 0.94, 1.62));
      wallStatsPainter.update([
        { val: String(Math.round(964 * r1)), label: 'Questions', p: r1 },
        { val: String(Math.round(515 * r2)), label: 'Active Days', p: r2 },
        {
          val: String(Math.round(49 * r3)),
          label: `Contests (LC ${Math.round(36 * r3)} · CF ${Math.round(13 * r3)})`,
          p: r3,
        },
      ]);

      const plP = easeOutCubic(seg(t, 0.48, 1.45));
      const plSub = easeOutCubic(seg(t, 1.3, 1.82));
      plaquePainter.update(Math.round(1609 * plP), plP, plSub);

      // B. Gold Trophy Cup Magic Conjuration (0.65s - 1.95s)
      const trP = easeOutQuint(seg(t, 0.65, 1.85));
      if (t < 0.65) {
        trophyGroup.visible = false;
        trophyShadowMat.opacity = 0;
        trophyMoteMat.opacity = 0;
      } else {
        trophyGroup.visible = true;
        trophyGroup.position.y = trophyRestY - 0.35 + 0.35 * trP;
        const sc = 0.65 + 0.35 * trP;
        trophyGroup.scale.setScalar(sc);
        trophyGroup.rotation.y = Math.PI * (1 - trP);
        trophyShadowMat.opacity = trP * 0.85;

        const mEnv = Math.sin(clamp01((t - 0.62) / 1.38) * Math.PI);
        trophyMoteMat.opacity = mEnv * 0.9;
        for (let i = 0; i < TROPHY_MOTES; i++) {
          const frac = i / TROPHY_MOTES;
          const swirlAngle = frac * Math.PI * 6 + t * 3.2;
          const rad = 0.24 + (1 - trP) * 0.28 + Math.sin(frac * 12) * 0.06;
          trophyMotePos[i * 3] = -0.78 + Math.cos(swirlAngle) * rad;
          trophyMotePos[i * 3 + 1] = PILLAR_TOP + 0.08 + frac * 0.92 + (t - 0.65) * 0.1;
          trophyMotePos[i * 3 + 2] = 0.16 + Math.sin(swirlAngle) * rad;
        }
        trophyMoteGeo.attributes.position.needsUpdate = true;
      }

      // C. Central Alcove Magic Show: 6 Stands + 6 Hexagonal Medals (1.10s - 3.30s)
      badgeEntries.forEach((b) => {
        const bStart = 1.1 + b.idx * 0.24;
        const localT = t - bStart;

        if (localT <= 0) {
          b.standGroup.visible = false;
          b.badgeGroup.visible = false;
          b.moteMat.opacity = 0;
          b.sheenMat.opacity = 0;
          if (b.starGlints) b.starGlints.forEach((g) => (g.material.opacity = 0));
          return;
        }

        // Oak stand slides cleanly up out of shelf surface
        const standP = easeOutCubic(clamp01(localT / 0.48));
        b.standGroup.visible = true;
        b.standGroup.position.y = b.shelfY - 0.16 + 0.16 * standP;

        // Medal flips/materializes cleanly into slot
        const medalP = easeOutQuint(clamp01((localT - 0.1) / 0.62));
        b.badgeGroup.visible = true;
        b.badgeGroup.position.y = b.restY + (1 - medalP) * 0.16;
        b.badgeGroup.scale.setScalar(0.72 + 0.28 * medalP);
        b.badgeGroup.rotation.y = Math.PI * (1 - medalP);

        // Golden-cream shimmer burst behind stand
        const puffT = clamp01(localT / 0.85);
        b.moteMat.opacity = Math.sin(puffT * Math.PI) * 0.85;
        for (let m = 0; m < b.moteSeeds.length; m++) {
          const sd = b.moteSeeds[m];
          const r = 0.08 + puffT * sd.speed;
          b.motePos[m * 3] = b.bx + Math.cos(sd.angle) * r;
          b.motePos[m * 3 + 1] = b.shelfY + 0.18 + puffT * sd.rise;
          b.motePos[m * 3 + 2] = b.bz - 0.08 + Math.sin(sd.angle) * 0.08;
        }
        b.moteGeo.attributes.position.needsUpdate = true;

        // Diagonal specular sheen sweep across face once locked in
        const sheenP = clamp01((localT - 0.56) / 0.46);
        if (sheenP > 0 && sheenP < 1) {
          b.sheenMat.opacity = Math.sin(sheenP * Math.PI) * 0.42;
          b.sheenMesh.position.x = -0.34 + sheenP * 0.68;
        } else {
          b.sheenMat.opacity = 0;
        }

        // HackerRank 5-star left-to-right warm glint ripple
        if (b.starGlints) {
          b.starGlints.forEach((gm, si) => {
            const gp = clamp01((localT - 0.72 - si * 0.1) / 0.34);
            gm.material.opacity = gp > 0 && gp < 1 ? Math.sin(gp * Math.PI) * 0.95 : 0;
          });
        }
      });

      // D. Right Wall Ceramic Donut Pie Charts (2.00s - 4.15s)
      applyDonut(leftDonut, t, 2.0);
      applyDonut(rightDonut, t, 2.32);

      // E. Four Ascending Topic Blocks — Masonry Assembly (3.15s - 5.25s)
      topicEntries.forEach((tp, idx) => {
        const tpStart = 3.15 + idx * 0.25;
        const localT = t - tpStart;

        if (localT <= 0) {
          tp.baseMesh.visible = false;
          tp.oakMesh.visible = false;
          tp.dustMat.opacity = 0;
          tp.painter.update(0, 0);
          return;
        }

        // 1. Terracotta base rises cleanly up from inside step
        const baseP = easeOutCubic(clamp01(localT / 0.52));
        tp.baseMesh.visible = true;
        tp.baseMesh.position.y = STEP_TOP_Y - tp.baseH * 0.5 + tp.baseH * baseP;

        // 2. ~180ms later, honey-oak column drops & quarter-turns into place
        const oakRaw = clamp01((localT - 0.18) / 0.64);
        if (oakRaw > 0) {
          const oakP = easeOutCubic(oakRaw);
          const sy = 1 - settlePulse(clamp01((localT - 0.78) / 0.34)) * 0.018;
          tp.oakMesh.visible = true;
          tp.oakMesh.position.y =
            STEP_TOP_Y + tp.baseH + tp.oakH / 2 + (1 - oakP) * 0.65;
          tp.oakMesh.rotation.y = (Math.PI / 2) * (1 - oakP);
          tp.oakMesh.scale.set(1, sy, 1);
        } else {
          tp.oakMesh.visible = false;
        }

        // Seam plaster-dust puffs radiating outward on landing
        const dustT = clamp01((localT - 0.72) / 0.62);
        if (dustT > 0 && dustT < 1) {
          tp.dustMat.opacity = Math.sin(dustT * Math.PI) * 0.5;
          for (let d = 0; d < 6; d++) {
            const a = (d / 6) * Math.PI * 2 + idx;
            const r = 0.2 + dustT * 0.28;
            tp.dustPos[d * 3] = tp.x + Math.cos(a) * r;
            tp.dustPos[d * 3 + 1] = STEP_TOP_Y + tp.baseH + dustT * 0.06;
            tp.dustPos[d * 3 + 2] = tp.tz + Math.sin(a) * r;
          }
          tp.dustGeo.attributes.position.needsUpdate = true;
        } else {
          tp.dustMat.opacity = 0;
        }

        // 3. Label floats softly up and sharpens directly above each block's top face
        const lblP = easeOutCubic(clamp01((localT - 0.62) / 0.5));
        tp.labelMesh.position.y = STEP_TOP_Y + tp.h + 0.19 + lblP * 0.08;
        tp.painter.update(Math.round(tp.value * lblP), lblP);
      });
    };

    // Pre-compile all WebGL shaders (including clipping planes & particles) to eliminate first-frame stutter!
    const visibilitySnapshot = [];
    diorama.traverse((obj) => {
      if (obj.isMesh || obj.isPoints) {
        obj.frustumCulled = false;
        visibilitySnapshot.push([obj, obj.visible]);
        obj.visible = true;
      }
    });
    renderer.compile(scene, camera);
    visibilitySnapshot.forEach(([obj, vis]) => {
      obj.visible = vis;
    });

    // Initial state: empty static room (or instant settled state for reduced motion)
    if (reducedMotion) {
      applyTimeline(TOTAL_DURATION + 0.5);
    } else {
      applyTimeline(0);
    }

    // ── Smooth Hover Raycasting (Trophy lift, Badge lift + Y-axis spin, Donut lift) ──
    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2(-10, -10);
    let hoverTarget = null; // { type: 'trophy' | 'badge' | 'donut', index?: number }
    let trophyHover = 0;

    // Assign lightweight userData tags for hit detection
    trophyGroup.traverse((o) => {
      if (o.isMesh) o.userData.hoverInfo = { type: 'trophy' };
    });
    badgeEntries.forEach((b, idx) => {
      b.badgeGroup.traverse((o) => {
        if (o.isMesh) o.userData.hoverInfo = { type: 'badge', index: idx };
      });
    });
    [leftDonut, rightDonut].forEach((d, idx) => {
      d.group.traverse((o) => {
        if (o.isMesh) o.userData.hoverInfo = { type: 'donut', index: idx };
      });
    });

    const hitObjects = [
      trophyGroup,
      ...badgeEntries.map((b) => b.badgeGroup),
      leftDonut.group,
      rightDonut.group,
    ];

    const onPointerMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (!completedRef.current && !reducedMotion) {
        hoverTarget = null;
        renderer.domElement.style.cursor = 'default';
        return;
      }
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(hitObjects, true);
      if (hits.length > 0 && hits[0].object.userData.hoverInfo) {
        hoverTarget = hits[0].object.userData.hoverInfo;
        renderer.domElement.style.cursor = 'pointer';
      } else {
        hoverTarget = null;
        renderer.domElement.style.cursor = 'default';
      }
    };

    const onPointerLeave = () => {
      hoverTarget = null;
      renderer.domElement.style.cursor = 'default';
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);

    const updateHoverEffects = (dt) => {
      const damp = 1 - Math.exp(-9.5 * dt);

      // 1. Trophy lift
      const tGoal = hoverTarget?.type === 'trophy' ? 1 : 0;
      trophyHover += (tGoal - trophyHover) * damp;
      trophyGroup.position.y = trophyRestY + trophyHover * 0.16;
      trophyGroup.position.z = 0.16 + trophyHover * 0.08;
      trophyGroup.rotation.y = trophyHover * 0.32;
      trophyGroup.scale.setScalar(1 + trophyHover * 0.06);

      // 2. Badge lift + continuous Y-axis spin on hover
      badgeEntries.forEach((b, idx) => {
        const isHov = hoverTarget?.type === 'badge' && hoverTarget.index === idx;
        b.hoverAmount += ((isHov ? 1 : 0) - b.hoverAmount) * damp;
        if (isHov) {
          b.spinAngle = (b.spinAngle + dt * 2.35) % (Math.PI * 2);
        } else {
          // Smoothly unwind back to facing front (0 rad)
          const diff =
            b.spinAngle > Math.PI ? Math.PI * 2 - b.spinAngle : -b.spinAngle;
          b.spinAngle += diff * (1 - Math.exp(-7.5 * dt));
          if (Math.abs(b.spinAngle) < 0.002 || Math.abs(b.spinAngle - Math.PI * 2) < 0.002) {
            b.spinAngle = 0;
          }
        }
        b.badgeGroup.position.y = b.restY + b.hoverAmount * 0.11;
        b.badgeGroup.position.z = b.bz + b.hoverAmount * 0.12;
        b.badgeGroup.scale.setScalar(1 + b.hoverAmount * 0.08);
        b.badgeGroup.rotation.y = b.spinAngle;
      });

      // 3. Donut ring lift forward off the wall
      [leftDonut, rightDonut].forEach((d, idx) => {
        const isHov = hoverTarget?.type === 'donut' && hoverTarget.index === idx;
        d.hoverAmount += ((isHov ? 1 : 0) - d.hoverAmount) * damp;
        d.group.position.y = d.baseY + d.hoverAmount * 0.07;
        d.group.position.z = d.baseZ + d.hoverAmount * 0.14;
        d.group.scale.setScalar(1 + d.hoverAmount * 0.055);
      });
    };

    /* ── Render Loop (clamped dt for silky-smooth 60fps progression) ── */
    let rafId = null;
    const renderFrame = (now) => {
      rafId = requestAnimationFrame(renderFrame);
      if (!isActiveRef.current) return;

      if (lastFrameNowRef.current === null) {
        lastFrameNowRef.current = now;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameNowRef.current) / 1000));
      lastFrameNowRef.current = now;

      if (reducedMotion) {
        updateHoverEffects(dt);
        renderer.render(scene, camera);
        return;
      }

      if (shouldAnimateRef.current) {
        if (!completedRef.current) {
          timelineTimeRef.current += dt;
          applyTimeline(timelineTimeRef.current);

          if (timelineTimeRef.current >= TOTAL_DURATION) {
            applyTimeline(TOTAL_DURATION + 0.1);
            completedRef.current = true;
            onCompleteRef.current?.();
          }
        } else {
          updateHoverEffects(dt);
        }
      } else {
        hoverTarget = null;
        trophyHover = 0;
        badgeEntries.forEach((b) => {
          b.hoverAmount = 0;
          b.spinAngle = 0;
        });
        [leftDonut, rightDonut].forEach((d) => {
          d.hoverAmount = 0;
          d.group.position.y = d.baseY;
          d.group.position.z = d.baseZ;
          d.group.scale.setScalar(1);
        });
        applyTimeline(0);
      }

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(renderFrame);

    /* ── Resize Observer ── */
    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || window.innerWidth;
      const nh = container.clientHeight || window.innerHeight;
      updateCameraForAspect(nw, nh);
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
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      ro.disconnect();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFallback) {
    return (
      <div className="w-full h-full flex items-center justify-center p-8 text-center text-[#5A4336]">
        <div className="max-w-md rounded-3xl bg-[#FAF5EE]/90 border border-[#C26D45]/20 p-6 shadow-sm">
          <p className="font-serif text-2xl text-[#2E1E16]">Problem Solving Diorama</p>
          <p className="mt-2 text-sm">
            964 Questions · 515 Active Days · 49 Contests · Rating 1609 (Max 1660)
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="w-full h-full relative"
      aria-label="Competitive Programming 3D Museum Diorama"
    />
  );
}
