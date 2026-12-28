import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';

const SCENE_CONFIGS = [
  // 0: Hogwarts Entrance
  {
    fogColor: 0x050814,
    fogDensity: 0.032,
    cameraPos: { x: 0, y: 2.2, z: 16 },
    ambientColor: 0x26345c,
    ambientIntensity: 0.85,
    accentColor: 0xffb347,
    accentIntensity: 2.4,
  },
  // 1: Enchanted Library
  {
    fogColor: 0x0c080a,
    fogDensity: 0.038,
    cameraPos: { x: -2.2, y: 2.8, z: 13.5 },
    ambientColor: 0x4b2e1e,
    ambientIntensity: 0.95,
    accentColor: 0xffa834,
    accentIntensity: 2.8,
  },
  // 2: Magical Observatory (Coding Stats)
  {
    fogColor: 0x040917,
    fogDensity: 0.03,
    cameraPos: { x: 1.8, y: 3.1, z: 14.5 },
    ambientColor: 0x1d3b5a,
    ambientIntensity: 0.9,
    accentColor: 0x4ee2b8,
    accentIntensity: 2.1,
  },
  // 3: Room of Requirement (Projects)
  {
    fogColor: 0x0b0610,
    fogDensity: 0.035,
    cameraPos: { x: 0, y: 1.8, z: 13 },
    ambientColor: 0x451a2b,
    ambientIntensity: 0.9,
    accentColor: 0xd4af37,
    accentIntensity: 2.6,
  },
  // 4: Potions Laboratory (Skills)
  {
    fogColor: 0x040d0c,
    fogDensity: 0.036,
    cameraPos: { x: -1.6, y: 2.0, z: 13.8 },
    ambientColor: 0x174538,
    ambientIntensity: 0.95,
    accentColor: 0x34d399,
    accentIntensity: 2.2,
  },
  // 5: The Great Hall (Education & Achievements)
  {
    fogColor: 0x0d0907,
    fogDensity: 0.032,
    cameraPos: { x: 0, y: 3.4, z: 15 },
    ambientColor: 0x4a3520,
    ambientIntensity: 1.0,
    accentColor: 0xffc66d,
    accentIntensity: 2.9,
  },
  // 6: The Owl Post (Connect)
  {
    fogColor: 0x050712,
    fogDensity: 0.028,
    cameraPos: { x: 1.2, y: 2.6, z: 15.5 },
    ambientColor: 0x222c4a,
    ambientIntensity: 0.85,
    accentColor: 0xf7d774,
    accentIntensity: 2.2,
  },
];

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')));
  } catch {
    return false;
  }
}

export default function HogwartsCanvas({ activeScene = 0, lumosBoost = false }) {
  const mountRef = useRef(null);
  const sceneStateRef = useRef({ activeScene, lumosBoost });
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  const controlsRef = useRef(null);

  useEffect(() => {
    sceneStateRef.current = { activeScene, lumosBoost };
    const ctrl = controlsRef.current;
    if (!ctrl) return;

    const cfg = SCENE_CONFIGS[activeScene] || SCENE_CONFIGS[0];

    gsap.to(ctrl.targetCamPos, {
      x: cfg.cameraPos.x,
      y: cfg.cameraPos.y,
      z: cfg.cameraPos.z,
      duration: 1.35,
      ease: 'power3.out',
    });

    const targetColor = new THREE.Color(cfg.fogColor);
    gsap.to(ctrl.scene.fog.color, {
      r: targetColor.r,
      g: targetColor.g,
      b: targetColor.b,
      duration: 1.2,
    });
    gsap.to(ctrl.scene.fog, {
      density: cfg.fogDensity,
      duration: 1.2,
    });

    const ambCol = new THREE.Color(cfg.ambientColor);
    gsap.to(ctrl.ambientLight.color, {
      r: ambCol.r,
      g: ambCol.g,
      b: ambCol.b,
      duration: 1.1,
    });

    const accCol = new THREE.Color(cfg.accentColor);
    gsap.to(ctrl.accentLight.color, {
      r: accCol.r,
      g: accCol.g,
      b: accCol.b,
      duration: 1.1,
    });
    gsap.to(ctrl.accentLight, {
      intensity: cfg.accentIntensity + (lumosBoost ? 1.4 : 0),
      duration: 0.9,
    });

    // Toggle scene-specific 3D groups smoothly
    gsap.to(ctrl.castleGroup.position, {
      y: activeScene === 0 ? -2.4 : -7.5,
      duration: 1.4,
      ease: 'power3.out',
    });
    gsap.to(ctrl.astrolabeGroup.scale, {
      x: activeScene === 2 ? 1.15 : 0.45,
      y: activeScene === 2 ? 1.15 : 0.45,
      z: activeScene === 2 ? 1.15 : 0.45,
      duration: 1.3,
      ease: 'power2.out',
    });
    gsap.to(ctrl.booksGroup.position, {
      y: activeScene === 1 || activeScene === 3 ? 0.2 : -6.0,
      duration: 1.3,
      ease: 'power2.out',
    });
  }, [activeScene, lumosBoost]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);

    if (!supportsWebGL()) {
      setWebglAvailable(false);
      return;
    }

    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(SCENE_CONFIGS[0].fogColor, SCENE_CONFIGS[0].fogDensity);

    const camera = new THREE.PerspectiveCamera(52, width / height, 0.1, 140);
    camera.position.set(0, 2.2, 16);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // ── Lights ──
    const ambientLight = new THREE.AmbientLight(0x26345c, 0.85);
    scene.add(ambientLight);

    const moonLight = new THREE.DirectionalLight(0xc7dcff, 1.35);
    moonLight.position.set(-12, 18, -10);
    scene.add(moonLight);

    const accentLight = new THREE.PointLight(0xffb347, 2.4, 38, 1.6);
    accentLight.position.set(0, 3.5, 6);
    scene.add(accentLight);

    // ── Moon & Starfield ──
    const starCount = window.innerWidth < 768 ? 450 : 950;
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 90;
      starPos[i * 3 + 1] = Math.random() * 45 - 6;
      starPos[i * 3 + 2] = -15 - Math.random() * 55;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xf7e7be,
      size: 0.14,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    const moonGeo = new THREE.SphereGeometry(2.8, 32, 32);
    const moonMat = new THREE.MeshBasicMaterial({ color: 0xe6efff });
    const moon = new THREE.Mesh(moonGeo, moonMat);
    moon.position.set(-11, 10.5, -28);
    scene.add(moon);

    const moonHaloGeo = new THREE.RingGeometry(3.0, 5.8, 48);
    const moonHaloMat = new THREE.MeshBasicMaterial({
      color: 0x9bbcff,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const moonHalo = new THREE.Mesh(moonHaloGeo, moonHaloMat);
    moonHalo.position.copy(moon.position);
    moonHalo.lookAt(camera.position);
    scene.add(moonHalo);

    // ── Hogwarts Castle Silhouette Architecture ──
    const castleGroup = new THREE.Group();
    castleGroup.position.set(0, -2.4, -8);

    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0x11172a,
      roughness: 0.85,
      metalness: 0.18,
    });
    const spireMat = new THREE.MeshStandardMaterial({
      color: 0x1b243f,
      roughness: 0.65,
      metalness: 0.35,
    });
    const windowMat = new THREE.MeshBasicMaterial({ color: 0xffc66d });

    const towers = [
      { x: 0, z: 0, r: 1.5, h: 7.5, spire: 3.4 },
      { x: -3.2, z: 1.1, r: 1.1, h: 5.8, spire: 2.6 },
      { x: 3.4, z: 0.9, r: 1.2, h: 6.2, spire: 2.8 },
      { x: -6.2, z: -0.6, r: 0.95, h: 4.8, spire: 2.2 },
      { x: 6.0, z: -0.8, r: 0.95, h: 4.9, spire: 2.3 },
      { x: -1.8, z: -1.8, r: 0.8, h: 8.2, spire: 3.6 },
      { x: 2.0, z: -1.5, r: 0.85, h: 7.0, spire: 3.0 },
    ];

    towers.forEach((t, idx) => {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(t.r * 0.92, t.r, t.h, 12), stoneMat);
      body.position.set(t.x, t.h / 2, t.z);
      castleGroup.add(body);

      const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r * 1.15, t.spire, 12), spireMat);
      cone.position.set(t.x, t.h + t.spire / 2, t.z);
      castleGroup.add(cone);

      // Warm lit castle windows
      for (let w = 0; w < 3; w++) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.38, 0.1), windowMat);
        win.position.set(t.x + (idx % 2 === 0 ? 0.25 : -0.25), 1.8 + w * 1.35, t.z + t.r * 0.96);
        castleGroup.add(win);
      }
    });

    // Great Hall bridge & rampart
    const hall = new THREE.Mesh(new THREE.BoxGeometry(10.5, 2.8, 2.4), stoneMat);
    hall.position.set(0, 1.4, 0.5);
    castleGroup.add(hall);
    scene.add(castleGroup);

    // ── Enchanted Floating Candles ──
    const candleGroup = new THREE.Group();
    const candleCount = window.innerWidth < 768 ? 18 : 34;
    const candles = [];
    const waxGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.55, 8);
    const waxMat = new THREE.MeshStandardMaterial({ color: 0xf7ecd5, roughness: 0.5 });
    const flameGeo = new THREE.SphereGeometry(0.075, 8, 8);
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xffc66d });

    for (let i = 0; i < candleCount; i++) {
      const c = new THREE.Group();
      const wax = new THREE.Mesh(waxGeo, waxMat);
      const flame = new THREE.Mesh(flameGeo, flameMat);
      flame.position.y = 0.34;
      flame.scale.y = 1.6;
      c.add(wax, flame);

      const baseX = (Math.random() - 0.5) * 20;
      const baseY = Math.random() * 7 - 1.5;
      const baseZ = (Math.random() - 0.5) * 14;
      c.position.set(baseX, baseY, baseZ);

      candles.push({
        mesh: c,
        flame,
        baseY,
        speed: 0.6 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
      });
      candleGroup.add(c);
    }
    scene.add(candleGroup);

    // ── Enchanted Floating Books ──
    const booksGroup = new THREE.Group();
    booksGroup.position.set(0, -6.0, 1);
    const bookColors = [0x6e1423, 0x1b6b4f, 0x26345c, 0x7c5319];
    const books = [];
    for (let i = 0; i < 12; i++) {
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.14, 0.78),
        new THREE.MeshStandardMaterial({
          color: bookColors[i % bookColors.length],
          roughness: 0.55,
          metalness: 0.25,
        })
      );
      const angle = (i / 12) * Math.PI * 2;
      const radius = 5.2 + (i % 3) * 1.4;
      book.position.set(Math.cos(angle) * radius, (Math.random() - 0.5) * 3.5, Math.sin(angle) * radius * 0.45);
      book.rotation.set(Math.random() * 0.4, angle, Math.random() * 0.3);
      books.push({ mesh: book, phase: i * 0.7, baseY: book.position.y });
      booksGroup.add(book);
    }
    scene.add(booksGroup);

    // ── Observatory Golden Astrolabe Rings ──
    const astrolabeGroup = new THREE.Group();
    astrolabeGroup.position.set(3.2, 0.5, -2);
    astrolabeGroup.scale.setScalar(0.45);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      metalness: 0.85,
      roughness: 0.22,
    });
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.045, 16, 72), ringMat);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.04, 16, 64), ringMat);
    const ring3 = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.035, 16, 56), ringMat);
    ring2.rotation.x = Math.PI / 3;
    ring3.rotation.y = Math.PI / 3;
    astrolabeGroup.add(ring1, ring2, ring3);
    scene.add(astrolabeGroup);

    // ── Golden Magical Dust Particles ──
    const dustCount = window.innerWidth < 768 ? 160 : 340;
    const dustGeo = new THREE.BufferGeometry();
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 24;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 14;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 16;
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xf7d774,
      size: 0.09,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    const targetCamPos = { x: 0, y: 2.2, z: 16 };
    const mouseParallax = { x: 0, y: 0 };

    controlsRef.current = {
      scene,
      ambientLight,
      accentLight,
      targetCamPos,
      castleGroup,
      astrolabeGroup,
      booksGroup,
    };

    const onMouseMove = (e) => {
      mouseParallax.x = (e.clientX / window.innerWidth - 0.5) * 1.4;
      mouseParallax.y = -(e.clientY / window.innerHeight - 0.5) * 0.9;
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let frameId = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (!mq.matches) {
        candles.forEach((c) => {
          c.mesh.position.y = c.baseY + Math.sin(t * c.speed + c.phase) * 0.25;
          const flicker = 1 + Math.sin(t * 9 + c.phase) * 0.14;
          c.flame.scale.set(flicker, flicker * 1.6, flicker);
        });

        books.forEach((b) => {
          b.mesh.position.y = b.baseY + Math.sin(t * 0.9 + b.phase) * 0.35;
          b.mesh.rotation.y += 0.003;
        });

        ring1.rotation.y = t * 0.18;
        ring2.rotation.z = t * 0.24;
        ring3.rotation.x = t * 0.3;

        dust.rotation.y = t * 0.025;
        stars.rotation.y = t * 0.006;
      }

      // Smooth cursor parallax
      camera.position.x += (targetCamPos.x + mouseParallax.x - camera.position.x) * 0.05;
      camera.position.y += (targetCamPos.y + mouseParallax.y - camera.position.y) * 0.05;
      camera.position.z += (targetCamPos.z - camera.position.z) * 0.05;
      camera.lookAt(0, 1.2, -3);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      controlsRef.current = null;
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (!webglAvailable || reducedMotion) {
    return (
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 20% 20%, rgba(212,175,55,0.12), transparent 45%), radial-gradient(ellipse at 80% 30%, rgba(110,20,35,0.18), transparent 50%), linear-gradient(180deg, #05070e 0%, #0b1021 60%, #05070e 100%)',
        }}
      />
    );
  }

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 z-0 pointer-events-none"
      aria-hidden="true"
    />
  );
}
