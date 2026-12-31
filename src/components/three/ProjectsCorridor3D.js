import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  createLimewashTextures,
  createHoneyOakTextures,
  createTerracottaTextures,
  createSoftShadowTexture,
} from './problemSolvingTextures.js';
import {
  createTravertineTextures,
  createProjectScreenTexture,
} from './projectsCorridorTextures.js';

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

/* ── Wide, Airy Sunlit Museum Corridor Constants ── */
const CAM_FOV = 42;
const BASE_CAM_DIST = 10.6;
const CAM_Y = 2.65;
const LOOK_Y = 2.55;
const WALL_GAP = 5.8;

// Wide portal hole (11.3 units wide!) showing sunlit left & right aisles
const WALL_HALF_W = 16;
const WALL_H = 9.2;
const WALL_DEPTH = 1.15;
const PORTAL_HW = 5.65;
const PORTAL_H = 4.95;
const PORTAL_R = 1.5;

// Distant peeking side exhibit rail
const PEEK_RAIL_X = 4.05;
const PEEK_RAIL_ROT = 0.25;
const PEEK_Z_OFFSET = 1.15;

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const easeInOutCubic = (x) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

function traceArchPath(target, hw, topY, r) {
  target.moveTo(-hw, 0);
  target.lineTo(-hw, topY - r);
  target.absarc(-hw + r, topY - r, r, Math.PI, Math.PI / 2, true);
  target.lineTo(hw - r, topY);
  target.absarc(hw - r, topY - r, r, Math.PI / 2, 0, true);
  target.lineTo(hw, 0);
}

function createOuterWallGeo() {
  const shape = new THREE.Shape();
  shape.moveTo(-WALL_HALF_W, 0);
  shape.lineTo(WALL_HALF_W, 0);
  shape.lineTo(WALL_HALF_W, WALL_H);
  shape.lineTo(-WALL_HALF_W, WALL_H);
  shape.closePath();

  const hole = new THREE.Path();
  traceArchPath(hole, PORTAL_HW, PORTAL_H, PORTAL_R);
  hole.lineTo(-PORTAL_HW, 0);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: WALL_DEPTH,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.032,
    bevelSegments: 3,
    curveSegments: 48,
  });
  geo.translate(0, 0, -WALL_DEPTH / 2);
  return geo;
}

/* ── Single Continuous Rounded-Arch Hollow Wood Frame Rib ── */
function createArchRibGeo(outerHW, outerTopY, outerR, innerHW, innerTopY, innerR, depth, bevel = 0.012) {
  const shape = new THREE.Shape();
  traceArchPath(shape, outerHW, outerTopY, outerR);
  shape.lineTo(innerHW, 0);
  shape.lineTo(innerHW, innerTopY - innerR);
  shape.absarc(innerHW - innerR, innerTopY - innerR, innerR, 0, Math.PI / 2, false);
  shape.lineTo(-innerHW + innerR, innerTopY);
  shape.absarc(-innerHW + innerR, innerTopY - innerR, innerR, Math.PI / 2, Math.PI, false);
  shape.lineTo(-innerHW, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: bevel > 0 ? 2 : 0,
    curveSegments: 48,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

/* ── Lush Asymmetrical Trailing Sage Pothos Vines (18-26 leaves per corner) ── */
function createLushHangingVine(leafMats, regGeo, side = 1, scaleLen = 1) {
  const group = new THREE.Group();
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.bezierCurveTo(0.055, 0.02, 0.075, 0.095, 0, 0.165);
  leafShape.bezierCurveTo(-0.075, 0.095, -0.055, 0.02, 0, 0);
  const leafGeo = regGeo(new THREE.ShapeGeometry(leafShape, 6));

  const strands = [
    { dx: 0, len: 1.55 * scaleLen, n: 10 },
    { dx: side * -0.16, len: 1.12 * scaleLen, n: 7 },
    { dx: side * 0.14, len: 0.85 * scaleLen, n: 6 },
  ];

  strands.forEach((s, si) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s.dx, 0, 0),
      new THREE.Vector3(s.dx + side * 0.06, -s.len * 0.34, 0.05),
      new THREE.Vector3(s.dx - side * 0.05, -s.len * 0.68, 0.02),
      new THREE.Vector3(s.dx + side * 0.05, -s.len, 0.05),
    ]);
    group.add(new THREE.Mesh(regGeo(new THREE.TubeGeometry(curve, 14, 0.009, 5, false)), leafMats[0]));

    for (let i = 1; i <= s.n; i++) {
      const t = i / (s.n + 0.35);
      const p = curve.getPoint(t);
      const leaf = new THREE.Mesh(leafGeo, leafMats[(i + si) % leafMats.length]);
      leaf.position.set(p.x + (i % 2 === 0 ? 0.04 : -0.04), p.y, p.z + 0.02);
      leaf.rotation.set(
        Math.PI * 0.66 + (i % 3) * 0.11,
        i % 2 === 0 ? 0.52 : -0.52,
        i % 2 === 0 ? -0.36 : 0.36
      );
      leaf.scale.setScalar(0.9 + (1 - t * 0.28) * 0.32);
      leaf.castShadow = true;
      group.add(leaf);
    }
  });
  return group;
}

/* ── Muted Dusty Terracotta Pot (#B86B49) + 20-Blade Sage Echeveria Succulent ── */
function createSucculentProp(terraMat, soilMat, leafOuterMat, leafInnerMat, shadowMat, regGeo) {
  const g = new THREE.Group();
  const potGeo = regGeo(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.145, 0),
        new THREE.Vector2(0.205, 0.33),
        new THREE.Vector2(0.22, 0.355),
        new THREE.Vector2(0.22, 0.42),
        new THREE.Vector2(0.185, 0.42),
        new THREE.Vector2(0.175, 0.37),
      ],
      26
    )
  );
  const pot = new THREE.Mesh(potGeo, terraMat);
  pot.castShadow = true;
  pot.receiveShadow = true;
  g.add(pot);

  const soil = new THREE.Mesh(regGeo(new THREE.CircleGeometry(0.18, 18)), soilMat);
  soil.rotation.x = -Math.PI / 2;
  soil.position.y = 0.375;
  g.add(soil);

  // 20-blade layered dusty-sage echeveria rosette (9 + 7 + 4)
  const leafGeo = regGeo(new THREE.ConeGeometry(0.052, 0.29, 6));
  leafGeo.scale(1, 1, 0.42);
  [
    { count: 9, r: 0.11, y: 0.46, tilt: 0.72, scale: 1.05, mat: leafOuterMat },
    { count: 7, r: 0.065, y: 0.49, tilt: 0.46, scale: 0.88, mat: leafOuterMat },
    { count: 4, r: 0.025, y: 0.515, tilt: 0.22, scale: 0.72, mat: leafInnerMat },
  ].forEach((tier, ti) => {
    for (let i = 0; i < tier.count; i++) {
      const a = (i / tier.count) * Math.PI * 2 + ti * 0.45;
      const blade = new THREE.Mesh(leafGeo, tier.mat);
      blade.position.set(Math.cos(a) * tier.r, tier.y, Math.sin(a) * tier.r);
      blade.rotation.set(Math.sin(a) * tier.tilt, -a, -Math.cos(a) * tier.tilt);
      blade.scale.setScalar(tier.scale);
      blade.castShadow = true;
      g.add(blade);
    }
  });

  const cs = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(0.95, 0.95)), shadowMat);
  cs.rotation.x = -Math.PI / 2;
  cs.position.y = 0.005;
  g.add(cs);
  return g;
}

/* ── Sculpted Matte Cream Ceramic Stoneware Vase (#EDE4D5) ── */
function createVaseProp(vaseMat, shadowMat, regGeo) {
  const g = new THREE.Group();
  const geo = regGeo(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.11, 0),
        new THREE.Vector2(0.21, 0.18),
        new THREE.Vector2(0.19, 0.31),
        new THREE.Vector2(0.105, 0.44),
        new THREE.Vector2(0.088, 0.5),
        new THREE.Vector2(0.102, 0.54),
        new THREE.Vector2(0.084, 0.54),
      ],
      28
    )
  );
  const mesh = new THREE.Mesh(geo, vaseMat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  g.add(mesh);

  const cs = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(0.92, 0.92)), shadowMat);
  cs.rotation.x = -Math.PI / 2;
  cs.position.y = 0.005;
  g.add(cs);
  return g;
}

export default function ProjectsCorridor3D({
  projects = [],
  activeIndex = 0,
  isActive = false,
  onSelectProject,
}) {
  const mountRef = useRef(null);
  const isActiveRef = useRef(isActive);
  const activeIdxRef = useRef(activeIndex);
  const onSelectRef = useRef(onSelectProject);
  const triggerTargetRef = useRef(null);
  const [webglFallback, setWebglFallback] = useState(false);

  useEffect(() => { isActiveRef.current = isActive; }, [isActive]);
  useEffect(() => { onSelectRef.current = onSelectProject; }, [onSelectProject]);

  useEffect(() => {
    activeIdxRef.current = activeIndex;
    if (triggerTargetRef.current) triggerTargetRef.current(activeIndex);
  }, [activeIndex, projects]);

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

    const getResponsiveCamDist = (w, h) => {
      const aspect = w / Math.max(1, h);
      return BASE_CAM_DIST * clamp((16 / 9) / aspect, 0.92, 1.18);
    };
    let camDist = getResponsiveCamDist(width, height);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#E9DFCE');
    scene.fog = new THREE.Fog('#EDE3D2', 13, 42);

    const camera = new THREE.PerspectiveCamera(CAM_FOV, width / height, 0.1, 140);
    camera.position.set(0, CAM_Y, -activeIdxRef.current * WALL_GAP + camDist);
    camera.lookAt(0, LOOK_Y, -activeIdxRef.current * WALL_GAP - 10);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.35 : 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.3;

    const geometries = [];
    const materials = [];
    const textures = [];
    const regGeo = (g) => { geometries.push(g); return g; };
    const regMat = (m) => { materials.push(m); return m; };
    const regTex = (t) => { textures.push(t); return t; };

    /* ── Warm Sunlit Photography Lighting ── */
    scene.add(new THREE.HemisphereLight('#FFF6E6', '#C6AC8E', 1.08));

    const keyLight = new THREE.DirectionalLight('#FFF0D4', 2.15);
    keyLight.position.set(-10, 10, 9);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.radius = 11;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 42;
    keyLight.shadow.camera.left = -16;
    keyLight.shadow.camera.right = 16;
    keyLight.shadow.camera.top = 11;
    keyLight.shadow.camera.bottom = -10;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.025;
    scene.add(keyLight);
    scene.add(keyLight.target);

    // Off-camera soft-spaced window mullion slats (feathered diagonal golden shafts!)
    const mullionGroup = new THREE.Group();
    const mullionMat = regMat(new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
    const barVGeo = regGeo(new THREE.BoxGeometry(0.42, 16, 0.18));
    const barHGeo = regGeo(new THREE.BoxGeometry(12, 0.38, 0.18));
    [-3.8, 0.4, 4.4].forEach((mx) => {
      const m = new THREE.Mesh(barVGeo, mullionMat);
      m.position.set(mx, 0, 0);
      m.castShadow = true;
      mullionGroup.add(m);
    });
    [-3.2, 1.8].forEach((my) => {
      const m = new THREE.Mesh(barHGeo, mullionMat);
      m.position.set(0, my, 0);
      m.rotation.z = 0.28;
      m.castShadow = true;
      mullionGroup.add(m);
    });
    scene.add(mullionGroup);

    // 3 warm inner-arch accent pointLights illuminating concentric honey-oak ribs
    const accentLights = [0, 1, 2].map(() => {
      const pl = new THREE.PointLight('#FFE3B8', 2.6, 10, 2);
      scene.add(pl);
      return pl;
    });

    /* ── High-Res Procedural PBR Textures ── */
    const wallPBR = createLimewashTextures({
      baseRgb: [236, 227, 212], // #ECE3D4 mottled limewash cream
      mottleStrength: 13,
      repeat: 2.2,
      seed: 109,
      baseRoughness: 0.94,
      size: 1024,
    });
    const oakPBR = createHoneyOakTextures({
      baseHex: '#C89F72', // natural light warm honey-oak
      grainHex: '#9C7347',
      vertical: true,
      seed: 315,
      size: 512,
    });
    const terraPBR = createLimewashTextures({
      baseRgb: [184, 107, 73], // #B86B49 muted dusty terracotta
      mottleStrength: 11,
      repeat: 1.2,
      seed: 211,
      baseRoughness: 0.88,
      size: 512,
    });
    const vasePBR = createLimewashTextures({
      baseRgb: [237, 228, 213], // #EDE4D5 matte speckled ceramic
      mottleStrength: 8,
      repeat: 1.0,
      seed: 411,
      baseRoughness: 0.88,
      size: 512,
    });
    const tilePBR = createTravertineTextures(8, 18, 521);
    const shadowTex = regTex(createSoftShadowTexture(0.25));

    [
      wallPBR.map, wallPBR.bumpMap, wallPBR.roughnessMap,
      oakPBR.map, oakPBR.bumpMap, oakPBR.roughnessMap,
      terraPBR.map, terraPBR.bumpMap, terraPBR.roughnessMap,
      vasePBR.map, vasePBR.bumpMap, vasePBR.roughnessMap,
      tilePBR.map, tilePBR.bumpMap, tilePBR.roughnessMap,
    ].forEach(regTex);

    const baseWallMat = regMat(
      new THREE.MeshStandardMaterial({
        map: wallPBR.map,
        bumpMap: wallPBR.bumpMap,
        bumpScale: 0.015,
        roughnessMap: wallPBR.roughnessMap,
        roughness: 0.94,
        metalness: 0,
      })
    );
    const baseOakMat = regMat(
      new THREE.MeshStandardMaterial({
        color: '#C89F72',
        map: oakPBR.map,
        bumpMap: oakPBR.bumpMap,
        bumpScale: 0.012,
        roughnessMap: oakPBR.roughnessMap,
        roughness: 0.6,
        metalness: 0.04,
      })
    );
    const baseSleeveMat = regMat(
      new THREE.MeshStandardMaterial({ color: '#8B6A48', roughness: 0.85, metalness: 0 })
    );
    const ivoryMat = regMat(
      new THREE.MeshStandardMaterial({ color: '#F5EEE3', map: vasePBR.map, roughness: 0.9 })
    );
    const terraMat = regMat(
      new THREE.MeshStandardMaterial({
        map: terraPBR.map,
        bumpMap: terraPBR.bumpMap,
        bumpScale: 0.016,
        roughness: 0.88,
      })
    );
    const vaseMat = regMat(
      new THREE.MeshStandardMaterial({
        map: vasePBR.map,
        bumpMap: vasePBR.bumpMap,
        bumpScale: 0.01,
        roughness: 0.88,
      })
    );
    const floorMat = regMat(
      new THREE.MeshStandardMaterial({
        map: tilePBR.map,
        bumpMap: tilePBR.bumpMap,
        bumpScale: 0.01,
        roughnessMap: tilePBR.roughnessMap,
        roughness: 0.78,
      })
    );
    const leafMats = [
      regMat(new THREE.MeshStandardMaterial({ color: '#5C7546', roughness: 0.78, side: THREE.DoubleSide })),
      regMat(new THREE.MeshStandardMaterial({ color: '#738C59', roughness: 0.78, side: THREE.DoubleSide })),
      regMat(new THREE.MeshStandardMaterial({ color: '#89A16B', roughness: 0.78, side: THREE.DoubleSide })),
    ];
    const succOuterMat = regMat(new THREE.MeshStandardMaterial({ color: '#6A8455', roughness: 0.72 }));
    const succInnerMat = regMat(new THREE.MeshStandardMaterial({ color: '#92AA7B', roughness: 0.7 }));
    const soilMat = regMat(new THREE.MeshStandardMaterial({ color: '#453123', roughness: 0.96 }));
    const contactShadowMat = regMat(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.25,
        depthWrite: false,
      })
    );

    /* ── Continuous Enclosed Corridor Shell ── */
    const projCount = Math.max(1, projects.length);
    const totalWallCount = projCount + 2;
    const floorDepth = 86;
    const floorZCenter = -totalWallCount * WALL_GAP * 0.45 + 12;

    const floor = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(38, floorDepth)), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, floorZCenter);
    floor.receiveShadow = true;
    scene.add(floor);

    const ceiling = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(38, floorDepth)), baseWallMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 8.9, floorZCenter);
    scene.add(ceiling);

    [-11.5, 11.5].forEach((sx) => {
      const sideWall = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(floorDepth, 9.2)), baseWallMat);
      sideWall.position.set(sx, 4.6, floorZCenter);
      sideWall.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
      sideWall.receiveShadow = true;
      scene.add(sideWall);
    });

    const endWall = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(30, 9.4)), baseWallMat);
    endWall.position.set(0, 4.6, -totalWallCount * WALL_GAP - 2.8);
    endWall.receiveShadow = true;
    scene.add(endWall);

    /* ── Wide Arch Walls with 8 Concentric Light Honey-Oak Ribs ── */
    const outerWallGeo = regGeo(createOuterWallGeo());
    const ribGeo = regGeo(
      createArchRibGeo(PORTAL_HW + 0.03, PORTAL_H + 0.03, PORTAL_R + 0.03, PORTAL_HW - 0.1, PORTAL_H - 0.1, PORTAL_R - 0.1, 0.088, 0.012)
    );
    const sleeveGeo = regGeo(
      createArchRibGeo(PORTAL_HW + 0.08, PORTAL_H + 0.07, PORTAL_R + 0.06, PORTAL_HW - 0.02, PORTAL_H - 0.02, PORTAL_R - 0.02, WALL_DEPTH - 0.04, 0)
    );
    const ribZs = [-0.52, -0.37, -0.22, -0.07, 0.07, 0.22, 0.37, 0.52];

    const walls = [];
    for (let i = 0; i < totalWallCount; i++) {
      const wallZ = -i * WALL_GAP;
      const wallGroup = new THREE.Group();
      wallGroup.position.set(0, 0, wallZ);
      scene.add(wallGroup);

      const wMat = regMat(baseWallMat.clone());
      const oMat = regMat(baseOakMat.clone());
      const sMat = regMat(baseSleeveMat.clone());
      wMat.transparent = true;
      oMat.transparent = true;
      sMat.transparent = true;

      const plasterWall = new THREE.Mesh(outerWallGeo, wMat);
      plasterWall.castShadow = true;
      plasterWall.receiveShadow = true;
      wallGroup.add(plasterWall);

      wallGroup.add(new THREE.Mesh(sleeveGeo, sMat));

      ribZs.forEach((rz) => {
        const rib = new THREE.Mesh(ribGeo, oMat);
        rib.position.z = rz;
        rib.castShadow = i < 2;
        rib.receiveShadow = true;
        wallGroup.add(rib);
      });

      const leftLen = i % 2 === 0 ? 1.05 : 0.72;
      const rightLen = i % 2 === 0 ? 0.78 : 1.12;
      const vineL = createLushHangingVine(leafMats, regGeo, -1, leftLen);
      vineL.position.set(-PORTAL_HW + 0.2, PORTAL_H - 1.1, 0.24);
      wallGroup.add(vineL);

      const vineR = createLushHangingVine(leafMats, regGeo, 1, rightLen);
      vineR.position.set(PORTAL_HW - 0.2, PORTAL_H - 1.06, -0.14);
      wallGroup.add(vineR);

      walls.push({
        wallZ,
        wallGroup,
        setOpacity: (alpha) => {
          const a = clamp(alpha, 0, 1);
          wallGroup.visible = a > 0.01;
          wMat.opacity = a;
          oMat.opacity = a;
          sMat.opacity = a;
        },
      });
    }

    /* ── Grounded Flanking Props & Center Card Floor Contact Shadow ── */
    const fgProps = new THREE.Group();
    const succulent = createSucculentProp(terraMat, soilMat, succOuterMat, succInnerMat, contactShadowMat, regGeo);
    succulent.position.set(-2.35, 0, 0);
    fgProps.add(succulent);
    const vase = createVaseProp(vaseMat, contactShadowMat, regGeo);
    vase.position.set(2.35, 0, 0);
    fgProps.add(vase);

    // Soft wide floor contact shadow under the centered HTML podium line
    const centerShadow = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(4.4, 1.35)), contactShadowMat);
    centerShadow.rotation.x = -Math.PI / 2;
    centerShadow.position.set(0, 0.005, 0);
    fgProps.add(centerShadow);
    scene.add(fgProps);

    /* ── Distant Peeking Side Exhibits ONLY (j = i + 1, j = i + 2) ── */
    const peekPodGeo = regGeo(new RoundedBoxGeometry(2.15, 1.35, 0.42, 3, 0.04));
    const peekBezelGeo = regGeo(new RoundedBoxGeometry(2.22, 1.32, 0.08, 3, 0.025));
    const peekScreenGeo = regGeo(new THREE.PlaneGeometry(2.06, 1.16));

    const peekingExhibits = projects.map((proj, idx) => {
      const side = idx % 2 === 1 ? 1 : -1;
      const g = new THREE.Group();
      const ez = -idx * WALL_GAP + PEEK_Z_OFFSET;
      g.position.set(side * PEEK_RAIL_X, 0, ez);
      g.rotation.y = -side * PEEK_RAIL_ROT;
      scene.add(g);

      const pod = new THREE.Mesh(peekPodGeo, ivoryMat);
      pod.position.y = 0.675;
      pod.castShadow = true;
      pod.receiveShadow = true;
      pod.userData.projectIndex = idx;
      g.add(pod);

      const bezel = new THREE.Mesh(peekBezelGeo, baseOakMat);
      bezel.position.set(0, 2.08, 0);
      bezel.castShadow = true;
      bezel.userData.projectIndex = idx;
      g.add(bezel);

      const screenTex = regTex(createProjectScreenTexture(proj));
      const screen = new THREE.Mesh(
        peekScreenGeo,
        regMat(new THREE.MeshBasicMaterial({ map: screenTex }))
      );
      screen.position.set(0, 2.08, 0.045);
      screen.userData.projectIndex = idx;
      g.add(screen);

      return { idx, group: g };
    });

    const syncPeekingVisibility = (actIdx) => {
      peekingExhibits.forEach((pe) => {
        // Show ONLY upcoming j = i+1 and j = i+2 (never active i or past j < i!)
        pe.group.visible = pe.idx === actIdx + 1 || pe.idx === actIdx + 2;
      });
    };

    const syncLightingToZ = (activeZ) => {
      keyLight.position.set(-10, 10, activeZ + 9);
      keyLight.target.position.set(0, 0, activeZ);
      keyLight.target.updateMatrixWorld();

      mullionGroup.position.set(-8.6, 5.8, activeZ + 5.2);
      mullionGroup.lookAt(0, 2.2, activeZ);

      accentLights.forEach((pl, k) => {
        pl.position.set(0, PORTAL_H - 0.65, activeZ - k * WALL_GAP);
      });
    };

    const syncWallOpacities = (camZ) => {
      walls.forEach((w) => {
        const dist = camZ - w.wallZ;
        if (dist <= 2.3) w.setOpacity(0);
        else if (dist < 4.9) w.setOpacity((dist - 2.3) / 2.6);
        else w.setOpacity(1);
      });
    };

    const initWallZ = -activeIdxRef.current * WALL_GAP;
    fgProps.position.set(0, 0, initWallZ + 1.25);
    syncLightingToZ(initWallZ);
    syncWallOpacities(camera.position.z);
    syncPeekingVisibility(activeIdxRef.current);

    /* ── Clickable Distant Peeking Side Exhibits (Zero hover animation) ── */
    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2(-10, -10);
    const clickableMeshes = peekingExhibits.flatMap((e) => e.group.children);

    const onPointerMove = (ev) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNDC.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false).filter((h) => h.object.parent?.visible);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'default';
    };

    const onPointerDown = (ev) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNDC.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false).filter((h) => h.object.parent?.visible);
      const hitIdx = hits[0]?.object?.userData?.projectIndex;
      if (typeof hitIdx === 'number' && hitIdx !== activeIdxRef.current) {
        onSelectRef.current?.(hitIdx);
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    /* ── Smooth 0.72s Z-Axis Walkthrough Glide ── */
    const walkState = {
      active: false,
      elapsed: 0,
      duration: 0.72,
      camStartZ: camera.position.z,
      camTargetZ: camera.position.z,
      targetIdx: activeIdxRef.current,
    };

    const startWalkTo = (newIdx) => {
      const safeIdx = clamp(newIdx, 0, Math.max(0, projects.length - 1));
      const targetWallZ = -safeIdx * WALL_GAP;
      syncPeekingVisibility(safeIdx);

      if (reducedMotion) {
        camera.position.z = targetWallZ + camDist;
        camera.lookAt(0, LOOK_Y, targetWallZ - 10);
        fgProps.position.z = targetWallZ + 1.25;
        syncLightingToZ(targetWallZ);
        syncWallOpacities(camera.position.z);
        return;
      }

      walkState.active = true;
      walkState.elapsed = 0;
      walkState.duration = Math.abs(safeIdx - walkState.targetIdx) > 1 ? 0.88 : 0.72;
      walkState.camStartZ = camera.position.z;
      walkState.camTargetZ = targetWallZ + camDist;
      walkState.targetIdx = safeIdx;
    };
    triggerTargetRef.current = startWalkTo;

    renderer.compile(scene, camera);

    let lastNow = null;
    let rafId = null;

    const renderFrame = (now) => {
      rafId = requestAnimationFrame(renderFrame);
      if (!isActiveRef.current) return;

      if (lastNow === null) lastNow = now;
      const dt = Math.min(0.033, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      if (walkState.active) {
        walkState.elapsed += dt;
        const p = Math.min(1, walkState.elapsed / walkState.duration);
        const eased = easeInOutCubic(p);

        camera.position.z = walkState.camStartZ + (walkState.camTargetZ - walkState.camStartZ) * eased;
        const focusZ = camera.position.z - camDist;
        camera.lookAt(0, LOOK_Y, focusZ - 10);
        fgProps.position.z = focusZ + 1.25;

        syncLightingToZ(focusZ);
        syncWallOpacities(camera.position.z);

        if (p >= 1) walkState.active = false;
      }

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(renderFrame);

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || window.innerWidth;
      const nh = container.clientHeight || window.innerHeight;
      camDist = getResponsiveCamDist(nw, nh);
      camera.aspect = nw / Math.max(1, nh);
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, nw < 768 ? 1.35 : 2));
      const wz = -activeIdxRef.current * WALL_GAP;
      if (!walkState.active) {
        camera.position.z = wz + camDist;
        camera.lookAt(0, LOOK_Y, wz - 10);
        syncWallOpacities(camera.position.z);
      }
    };
    window.addEventListener('resize', onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    return () => {
      triggerTargetRef.current = null;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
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
  }, [projects]);

  if (webglFallback) {
    return null;
  }

  return (
    <div
      ref={mountRef}
      className="w-full h-full relative"
      aria-label="Selected Projects 3D Sunlit Museum Gallery Background"
    />
  );
}
