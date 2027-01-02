import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  createLimewashTextures,
  createHoneyOakTextures,
  createSoftShadowTexture,
} from './problemSolvingTextures.js';
import {
  createTravertineTextures,
  createSunlitGalleryWallTexture,
  createPeekingPedestalLabelTexture,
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

/* ── Sunlit Gallery Arched Hallway Constants (Matched to Reference) ── */
const CAM_FOV = 42;
const BASE_CAM_DIST = 10.6;
const CAM_Y = 2.68;
const LOOK_Y = 2.74;
const WALL_GAP = 5.4;

// Outer wall & wide low-crown rounded-arch opening
const WALL_HALF_W = 16;
const WALL_H = 9.0;
const WALL_DEPTH = 1.12;
const PORTAL_HW = 4.95;
const PORTAL_H = 4.56;
const PORTAL_R = 1.38;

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
    bevelThickness: 0.028,
    bevelSize: 0.028,
    bevelSegments: 3,
    curveSegments: 52,
  });
  geo.translate(0, 0, -WALL_DEPTH / 2);

  // Normalize planar UVs across the visible 16:9 viewport frame so sunlit left window shafts land accurately
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const uvMinX = -7.5;
  const uvMaxX = 7.5;
  const uvMinY = 0.0;
  const uvMaxY = 6.95;
  for (let i = 0; i < pos.count; i++) {
    const u = clamp((pos.getX(i) - uvMinX) / (uvMaxX - uvMinX), 0, 1);
    const v = clamp((pos.getY(i) - uvMinY) / (uvMaxY - uvMinY), 0, 1);
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;

  return geo;
}

/* ── Continuous Rounded-Arch Fluted Honey-Oak Rib ── */
function createArchRibGeo(outerHW, outerTopY, outerR, innerHW, innerTopY, innerR, depth, bevel = 0.01) {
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
    curveSegments: 52,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

/* ── Trailing Sage-Olive Ivy Vines tucked inside receding arches ── */
function createLushHangingVine(leafMats, regGeo, side = 1, scaleLen = 1) {
  const group = new THREE.Group();
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.bezierCurveTo(0.055, 0.02, 0.075, 0.095, 0, 0.165);
  leafShape.bezierCurveTo(-0.075, 0.095, -0.055, 0.02, 0, 0);
  const leafGeo = regGeo(new THREE.ShapeGeometry(leafShape, 6));

  const strands = [
    { dx: 0, len: 1.48 * scaleLen, n: 10 },
    { dx: side * -0.15, len: 1.08 * scaleLen, n: 7 },
    { dx: side * 0.13, len: 0.78 * scaleLen, n: 6 },
  ];

  strands.forEach((s, si) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s.dx, 0, 0),
      new THREE.Vector3(s.dx + side * 0.055, -s.len * 0.34, 0.045),
      new THREE.Vector3(s.dx - side * 0.045, -s.len * 0.68, 0.02),
      new THREE.Vector3(s.dx + side * 0.05, -s.len, 0.04),
    ]);
    group.add(new THREE.Mesh(regGeo(new THREE.TubeGeometry(curve, 14, 0.0085, 5, false)), leafMats[0]));

    for (let i = 1; i <= s.n; i++) {
      const t = i / (s.n + 0.35);
      const p = curve.getPoint(t);
      const leaf = new THREE.Mesh(leafGeo, leafMats[(i + si) % leafMats.length]);
      leaf.position.set(p.x + (i % 2 === 0 ? 0.038 : -0.038), p.y, p.z + 0.018);
      leaf.rotation.set(
        Math.PI * 0.66 + (i % 3) * 0.11,
        i % 2 === 0 ? 0.5 : -0.5,
        i % 2 === 0 ? -0.34 : 0.34
      );
      leaf.scale.setScalar(0.86 + (1 - t * 0.28) * 0.32);
      leaf.castShadow = true;
      group.add(leaf);
    }
  });
  return group;
}

/* ── Terracotta Pot (#CB825C) + Compact Sage Echeveria Succulent ── */
function createSucculentProp(terraMat, soilMat, leafOuterMat, leafInnerMat, shadowMat, regGeo) {
  const g = new THREE.Group();
  const potGeo = regGeo(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.145, 0),
        new THREE.Vector2(0.205, 0.32),
        new THREE.Vector2(0.222, 0.345),
        new THREE.Vector2(0.222, 0.415),
        new THREE.Vector2(0.186, 0.415),
        new THREE.Vector2(0.176, 0.365),
      ],
      28
    )
  );
  const pot = new THREE.Mesh(potGeo, terraMat);
  pot.castShadow = true;
  pot.receiveShadow = true;
  g.add(pot);

  const soil = new THREE.Mesh(regGeo(new THREE.CircleGeometry(0.18, 18)), soilMat);
  soil.rotation.x = -Math.PI / 2;
  soil.position.y = 0.37;
  g.add(soil);

  const leafGeo = regGeo(new THREE.ConeGeometry(0.052, 0.28, 6));
  leafGeo.scale(1, 1, 0.44);
  [
    { count: 9, r: 0.11, y: 0.455, tilt: 0.72, scale: 1.05, mat: leafOuterMat },
    { count: 7, r: 0.065, y: 0.485, tilt: 0.46, scale: 0.88, mat: leafOuterMat },
    { count: 4, r: 0.025, y: 0.51, tilt: 0.22, scale: 0.72, mat: leafInnerMat },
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

/* ── Sculpted Matte Cream Ceramic Stoneware Vase (#D8C7AE) — Clean, No Sprigs ── */
function createVaseProp(vaseMat, shadowMat, regGeo) {
  const g = new THREE.Group();
  const geo = regGeo(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.115, 0),
        new THREE.Vector2(0.215, 0.185),
        new THREE.Vector2(0.195, 0.32),
        new THREE.Vector2(0.105, 0.45),
        new THREE.Vector2(0.088, 0.51),
        new THREE.Vector2(0.104, 0.55),
        new THREE.Vector2(0.086, 0.55),
      ],
      30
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
    scene.background = new THREE.Color('#DED1BE');
    scene.fog = new THREE.Fog('#E3D6C3', 16, 44);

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
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.28;

    const geometries = [];
    const materials = [];
    const textures = [];
    const regGeo = (g) => { geometries.push(g); return g; };
    const regMat = (m) => { materials.push(m); return m; };
    const regTex = (t) => { textures.push(t); return t; };

    /* ── Warm Sunlit Architectural Gallery Lighting ── */
    scene.add(new THREE.HemisphereLight('#FFF6E8', '#BDAA92', 1.18));

    const keyLight = new THREE.DirectionalLight('#FFF0D6', 1.78);
    keyLight.position.set(-10, 9.5, 9);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.radius = 10;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 42;
    keyLight.shadow.camera.left = -16;
    keyLight.shadow.camera.right = 16;
    keyLight.shadow.camera.top = 11;
    keyLight.shadow.camera.bottom = -10;
    keyLight.shadow.bias = -0.0006;
    keyLight.shadow.normalBias = 0.035;
    scene.add(keyLight);
    scene.add(keyLight.target);

    // Subtle soft warm inner-arch fill lights illuminating honey-oak fluted slats
    const accentLights = [0, 1, 2].map(() => {
      const pl = new THREE.PointLight('#FFE2B8', 2.4, 9.5, 2);
      scene.add(pl);
      return pl;
    });

    /* ── High-Res Procedural PBR & Painted Sunlight Textures ── */
    const sunlitWallMap = regTex(createSunlitGalleryWallTexture(1536, 864));
    const oakPBR = createHoneyOakTextures({
      baseHex: '#A6764B', // warm fluted honey-oak matching #916441–#AA845F
      grainHex: '#7A5230',
      vertical: true,
      seed: 315,
      size: 512,
    });
    const terraPBR = createLimewashTextures({
      baseRgb: [203, 130, 92], // #CB825C dusty terracotta pot
      mottleStrength: 10,
      repeat: 1.2,
      seed: 211,
      baseRoughness: 0.88,
      size: 512,
    });
    const vasePBR = createLimewashTextures({
      baseRgb: [222, 206, 182], // #DECEB6 matte cream stoneware ceramic
      mottleStrength: 8,
      repeat: 1.0,
      seed: 411,
      baseRoughness: 0.88,
      size: 512,
    });
    const tilePBR = createTravertineTextures(8, 18, 521);
    const shadowTex = regTex(createSoftShadowTexture(0.28));

    [
      oakPBR.map, oakPBR.bumpMap, oakPBR.roughnessMap,
      terraPBR.map, terraPBR.bumpMap, terraPBR.roughnessMap,
      vasePBR.map, vasePBR.bumpMap, vasePBR.roughnessMap,
      tilePBR.map, tilePBR.bumpMap, tilePBR.roughnessMap,
    ].forEach(regTex);

    // Flat limewash plaster walls: NO bumpMap to avoid shadow-acne moire
    const baseWallMat = regMat(
      new THREE.MeshStandardMaterial({
        map: sunlitWallMap,
        roughness: 0.96,
        metalness: 0,
      })
    );
    const shellWallMat = regMat(
      new THREE.MeshStandardMaterial({
        color: '#D9CBB7',
        roughness: 0.96,
        metalness: 0,
      })
    );
    const baseOakMat = regMat(
      new THREE.MeshStandardMaterial({
        color: '#B5855A',
        map: oakPBR.map,
        bumpMap: oakPBR.bumpMap,
        bumpScale: 0.012,
        roughnessMap: oakPBR.roughnessMap,
        roughness: 0.64,
        metalness: 0.03,
      })
    );
    const baseSleeveMat = regMat(
      new THREE.MeshStandardMaterial({
        color: '#6B472B', // crisp dark groove shadows between fluted oak slats
        roughness: 0.88,
        metalness: 0,
      })
    );
    const ivoryMat = regMat(
      new THREE.MeshStandardMaterial({
        color: '#F4EDE2',
        roughness: 0.9,
        metalness: 0,
      })
    );
    const pedestalCapMat = regMat(
      new THREE.MeshStandardMaterial({
        color: '#DDD0BF',
        roughness: 0.92,
        metalness: 0,
      })
    );
    const terraMat = regMat(
      new THREE.MeshStandardMaterial({
        map: terraPBR.map,
        bumpMap: terraPBR.bumpMap,
        bumpScale: 0.014,
        roughness: 0.88,
      })
    );
    const vaseMat = regMat(
      new THREE.MeshStandardMaterial({
        map: vasePBR.map,
        bumpMap: vasePBR.bumpMap,
        bumpScale: 0.01,
        roughness: 0.86,
      })
    );
    const floorMat = regMat(
      new THREE.MeshStandardMaterial({
        map: tilePBR.map,
        bumpMap: tilePBR.bumpMap,
        bumpScale: 0.008,
        roughnessMap: tilePBR.roughnessMap,
        roughness: 0.8,
      })
    );
    const leafMats = [
      regMat(new THREE.MeshStandardMaterial({ color: '#4E673A', roughness: 0.78, side: THREE.DoubleSide })),
      regMat(new THREE.MeshStandardMaterial({ color: '#637C4B', roughness: 0.78, side: THREE.DoubleSide })),
      regMat(new THREE.MeshStandardMaterial({ color: '#78925C', roughness: 0.78, side: THREE.DoubleSide })),
    ];
    const succOuterMat = regMat(new THREE.MeshStandardMaterial({ color: '#678052', roughness: 0.72 }));
    const succInnerMat = regMat(new THREE.MeshStandardMaterial({ color: '#8FA779', roughness: 0.7 }));
    const soilMat = regMat(new THREE.MeshStandardMaterial({ color: '#422E21', roughness: 0.96 }));
    const contactShadowMat = regMat(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      })
    );

    /* ── Continuous Enclosed Corridor Shell ── */
    const projCount = Math.max(1, projects.length);
    const totalWallCount = projCount + 3;
    const floorDepth = 88;
    const floorZCenter = -totalWallCount * WALL_GAP * 0.42 + 14;

    const floor = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(42, floorDepth)), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, floorZCenter);
    floor.receiveShadow = true;
    scene.add(floor);

    const ceiling = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(42, floorDepth)), shellWallMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 8.75, floorZCenter);
    scene.add(ceiling);

    [-11.5, 11.5].forEach((sx) => {
      const sideWall = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(floorDepth, 9.2)), shellWallMat);
      sideWall.position.set(sx, 4.6, floorZCenter);
      sideWall.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
      sideWall.receiveShadow = true;
      scene.add(sideWall);
    });

    const endWall = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(32, 9.4)), shellWallMat);
    endWall.position.set(0, 4.6, -totalWallCount * WALL_GAP - 2.6);
    endWall.receiveShadow = true;
    scene.add(endWall);

    /* ── Fluted Honey-Oak Arch Walls (Opaque when settled so nothing bleeds through!) ── */
    const outerWallGeo = regGeo(createOuterWallGeo());
    const ribGeo = regGeo(
      createArchRibGeo(
        PORTAL_HW + 0.04,
        PORTAL_H + 0.04,
        PORTAL_R + 0.04,
        PORTAL_HW - 0.14,
        PORTAL_H - 0.14,
        PORTAL_R - 0.14,
        0.095,
        0.01
      )
    );
    const sleeveGeo = regGeo(
      createArchRibGeo(
        PORTAL_HW + 0.08,
        PORTAL_H + 0.08,
        PORTAL_R + 0.06,
        PORTAL_HW - 0.04,
        PORTAL_H - 0.04,
        PORTAL_R - 0.04,
        WALL_DEPTH - 0.04,
        0
      )
    );
    const ribZs = [-0.50, -0.357, -0.214, -0.071, 0.071, 0.214, 0.357, 0.50];

    const walls = [];
    for (let i = 0; i < totalWallCount; i++) {
      const wallZ = -i * WALL_GAP;
      const wallGroup = new THREE.Group();
      wallGroup.position.set(0, 0, wallZ);
      scene.add(wallGroup);

      const wMat = regMat(baseWallMat.clone());
      const oMat = regMat(baseOakMat.clone());
      const sMat = regMat(baseSleeveMat.clone());
      // Start strictly opaque so background geometry never sorts ahead of front walls!
      wMat.transparent = false;
      wMat.depthWrite = true;
      oMat.transparent = false;
      oMat.depthWrite = true;
      sMat.transparent = false;
      sMat.depthWrite = true;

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

      // Trailing ivy vines sit INSIDE receding arches (leaving front arch frame crisp)
      const leftLen = i % 2 === 0 ? 0.96 : 1.12;
      const rightLen = i % 2 === 0 ? 0.88 : 1.04;
      const vineL = createLushHangingVine(leafMats, regGeo, -1, leftLen);
      vineL.position.set(-PORTAL_HW + 0.16, PORTAL_H - 0.96, i === 0 ? -0.78 : 0.22);
      wallGroup.add(vineL);

      const vineR = createLushHangingVine(leafMats, regGeo, 1, rightLen);
      vineR.position.set(PORTAL_HW - 0.16, PORTAL_H - 0.92, i === 0 ? -0.78 : -0.18);
      wallGroup.add(vineR);

      let wasTransparent = false;
      walls.push({
        wallZ,
        wallGroup,
        setOpacity: (alpha) => {
          const a = clamp(alpha, 0, 1);
          wallGroup.visible = a > 0.01;
          const needTransparent = a < 0.999 && a > 0.01;
          if (needTransparent !== wasTransparent) {
            wasTransparent = needTransparent;
            wMat.transparent = needTransparent;
            wMat.depthWrite = !needTransparent;
            oMat.transparent = needTransparent;
            oMat.depthWrite = !needTransparent;
            sMat.transparent = needTransparent;
            sMat.depthWrite = !needTransparent;
            wMat.needsUpdate = true;
            oMat.needsUpdate = true;
            sMat.needsUpdate = true;
          }
          wMat.opacity = a;
          oMat.opacity = a;
          sMat.opacity = a;
        },
      });
    }

    /* ── Grounded Foreground Props flanking the Centered HTML Podium ── */
    const fgProps = new THREE.Group();
    const succulent = createSucculentProp(
      terraMat,
      soilMat,
      succOuterMat,
      succInnerMat,
      contactShadowMat,
      regGeo
    );
    succulent.position.set(-2.18, 0, 0);
    fgProps.add(succulent);

    const vase = createVaseProp(vaseMat, contactShadowMat, regGeo);
    vase.position.set(2.18, 0, 0);
    fgProps.add(vase);

    // Wide soft contact shadow grounding the centered exhibit podium
    const centerShadow = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(4.1, 1.25)), contactShadowMat);
    centerShadow.rotation.x = -Math.PI / 2;
    centerShadow.position.set(0, 0.005, 0);
    fgProps.add(centerShadow);
    scene.add(fgProps);

    /* ── Peeking Upcoming Exhibits — Strictly RIGHT Corridor Only (Clean Empty Left Side!) ── */
    const peekPodGeo = regGeo(new RoundedBoxGeometry(1.18, 1.54, 0.36, 3, 0.03));
    const peekKickGeo = regGeo(new RoundedBoxGeometry(1.06, 0.08, 0.32, 2, 0.01));
    const peekNeckGeo = regGeo(new RoundedBoxGeometry(0.28, 0.14, 0.14, 2, 0.01));
    const peekBezelGeo = regGeo(new RoundedBoxGeometry(1.42, 0.88, 0.07, 3, 0.02));
    const peekScreenGeo = regGeo(new THREE.PlaneGeometry(1.28, 0.74));
    const peekLabelGeo = regGeo(new THREE.PlaneGeometry(1.06, 0.23));

    const peekingExhibits = projects.map((proj, idx) => {
      const g = new THREE.Group();
      scene.add(g);

      const pod = new THREE.Mesh(peekPodGeo, ivoryMat);
      pod.position.y = 0.81;
      pod.castShadow = true;
      pod.receiveShadow = true;
      pod.userData.projectIndex = idx;
      g.add(pod);

      const kick = new THREE.Mesh(peekKickGeo, pedestalCapMat);
      kick.position.y = 0.04;
      kick.receiveShadow = true;
      g.add(kick);

      const labelTex = regTex(createPeekingPedestalLabelTexture(idx, proj.title));
      const labelMesh = new THREE.Mesh(
        peekLabelGeo,
        regMat(new THREE.MeshBasicMaterial({ map: labelTex, transparent: true, toneMapped: false }))
      );
      labelMesh.position.set(0, 1.32, 0.186);
      labelMesh.userData.projectIndex = idx;
      g.add(labelMesh);

      const neck = new THREE.Mesh(peekNeckGeo, baseOakMat);
      neck.position.set(0, 1.65, 0);
      g.add(neck);

      const bezel = new THREE.Mesh(peekBezelGeo, baseOakMat);
      bezel.position.set(0, 2.16, 0);
      bezel.castShadow = true;
      bezel.userData.projectIndex = idx;
      g.add(bezel);

      const screenTex = regTex(createProjectScreenTexture(proj));
      const screen = new THREE.Mesh(
        peekScreenGeo,
        regMat(new THREE.MeshBasicMaterial({ map: screenTex }))
      );
      screen.position.set(0, 2.16, 0.04);
      screen.userData.projectIndex = idx;
      g.add(screen);

      const cs = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(1.5, 0.85)), contactShadowMat);
      cs.rotation.x = -Math.PI / 2;
      cs.position.y = 0.005;
      g.add(cs);

      return { idx, group: g };
    });

    const syncPeekingVisibility = (actIdx) => {
      peekingExhibits.forEach((pe) => {
        const offset = pe.idx - actIdx;
        // Strictly show ONLY the next 1 or 2 UPCOMING projects down the RIGHT aisle!
        // Never show active project, never show past/crossed projects, never put anything on the left!
        if (offset === 1 || offset === 2) {
          pe.group.visible = true;
          const xPos = offset === 1 ? 4.48 : 4.74;
          const ez = -pe.idx * WALL_GAP + 1.15;
          pe.group.position.set(xPos, 0, ez);
          pe.group.rotation.y = -0.05;
        } else {
          pe.group.visible = false;
        }
      });
    };

    const syncLightingToZ = (activeZ) => {
      keyLight.position.set(-10, 9.5, activeZ + 9);
      keyLight.target.position.set(0, 0, activeZ);
      keyLight.target.updateMatrixWorld();

      accentLights.forEach((pl, k) => {
        pl.position.set(0, PORTAL_H - 0.58, activeZ - k * WALL_GAP);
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
    fgProps.position.set(0, 0, initWallZ + 1.15);
    syncLightingToZ(initWallZ);
    syncWallOpacities(camera.position.z);
    syncPeekingVisibility(activeIdxRef.current);

    /* ── Clickable Upcoming Right-Side Kiosks ── */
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

    /* ── Smooth Z-Axis Walkthrough Glide ── */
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
        fgProps.position.z = targetWallZ + 1.15;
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
        fgProps.position.z = focusZ + 1.15;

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
