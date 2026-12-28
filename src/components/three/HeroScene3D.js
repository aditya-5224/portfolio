import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')));
  } catch {
    return false;
  }
}

export default function HeroScene3D({ isActive = true }) {
  const mountRef = useRef(null);
  const activeRef = useRef(isActive);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    activeRef.current = isActive;
  }, [isActive]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches || !supportsWebGL()) {
      setFallback(true);
      return;
    }

    const container = mountRef.current;
    if (!container) return;

    const isMobile = window.innerWidth < 768;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, isMobile ? 10 : 8.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    // ── Studio Lighting matching White / Coral / Orange palette ──
    const ambient = new THREE.AmbientLight(0xffffff, 1.3);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff5eb, 2.2);
    keyLight.position.set(6, 7, 8);
    scene.add(keyLight);

    const coralRim = new THREE.PointLight(0xff5252, 3.2, 24, 1.4);
    coralRim.position.set(-5, -2, 5);
    scene.add(coralRim);

    const orangeFill = new THREE.PointLight(0xff8c2b, 2.8, 22, 1.4);
    orangeFill.position.set(5, -4, 4);
    scene.add(orangeFill);

    // ── Shared Geometries & Materials (for clean disposal) ──
    const geometries = [];
    const materials = [];

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.12,
      metalness: 0.05,
      transmission: isMobile ? 0 : 0.72,
      thickness: 0.9,
      ior: 1.45,
      transparent: true,
      opacity: isMobile ? 0.55 : 0.9,
    });
    const coralGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xff6b5a,
      roughness: 0.18,
      metalness: 0.15,
      transparent: true,
      opacity: 0.68,
    });
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.25,
      metalness: 0.55,
      transparent: true,
      opacity: 0.5,
    });
    const wireframeMat = new THREE.MeshBasicMaterial({
      color: 0xff5252,
      wireframe: true,
      transparent: true,
      opacity: 0.12,
    });
    materials.push(glassMat, coralGlassMat, ringMat, wireframeMat);

    const heroGroup = new THREE.Group();
    scene.add(heroGroup);

    // Primary sculpted geometric crystal (subtle, clean architectural aesthetic)
    const knotGeo = new THREE.TorusKnotGeometry(1.15, 0.28, isMobile ? 64 : 112, 16, 2, 3);
    geometries.push(knotGeo);
    const knotMesh = new THREE.Mesh(knotGeo, glassMat);
    knotMesh.position.set(0, 0, -0.4);
    heroGroup.add(knotMesh);

    // Inner wireframe icosahedron for subtle depth
    const icoGeo = new THREE.IcosahedronGeometry(2.15, 1);
    geometries.push(icoGeo);
    const icoWire = new THREE.Mesh(icoGeo, wireframeMat);
    heroGroup.add(icoWire);

    // Sleek orbital rings
    const ring1Geo = new THREE.TorusGeometry(2.45, 0.024, 12, 84);
    const ring2Geo = new THREE.TorusGeometry(3.05, 0.016, 12, 96);
    geometries.push(ring1Geo, ring2Geo);
    const ring1 = new THREE.Mesh(ring1Geo, ringMat);
    ring1.rotation.set(Math.PI * 0.32, Math.PI * 0.12, 0);
    const ring2 = new THREE.Mesh(ring2Geo, ringMat);
    ring2.rotation.set(-Math.PI * 0.28, Math.PI * 0.35, 0.2);
    heroGroup.add(ring1, ring2);

    // Instanced floating geometric nodes (single draw call!)
    const nodeCount = isMobile ? 10 : 18;
    const nodeGeo = new THREE.OctahedronGeometry(0.14, 0);
    geometries.push(nodeGeo);
    const nodes = new THREE.InstancedMesh(nodeGeo, coralGlassMat, nodeCount);
    const nodeData = [];
    const dummy = new THREE.Object3D();

    for (let i = 0; i < nodeCount; i++) {
      const angle = (i / nodeCount) * Math.PI * 2;
      const radius = 2.6 + (i % 3) * 0.65;
      const y = (Math.sin(i * 1.9) * 1.6);
      const speed = 0.22 + (i % 4) * 0.08;
      const scale = 0.55 + (i % 3) * 0.4;
      nodeData.push({ angle, radius, y, speed, scale, phase: i * 0.85 });

      dummy.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius * 0.55);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      nodes.setMatrixAt(i, dummy.matrix);
    }
    nodes.instanceMatrix.needsUpdate = true;
    heroGroup.add(nodes);

    // Subtle ambient particle dust
    const dustCount = isMobile ? 60 : 130;
    const dustGeo = new THREE.BufferGeometry();
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 12;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 8;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1;
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xff6b5a,
      size: 0.055,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    });
    geometries.push(dustGeo);
    materials.push(dustMat);
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    // ── Pointer Parallax (ref-based, zero React churn) ──
    const pointer = { tx: 0, ty: 0, x: 0, y: 0 };
    const onPointerMove = (e) => {
      if (e.pointerType === 'touch') return;
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = -(e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize);

    // ── Animation Loop (pauses when tab hidden or Hero off-screen) ──
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let tabVisible = !document.hidden;

    const onVisibilityChange = () => {
      tabVisible = !document.hidden;
      lastTime = performance.now();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const animate = (now) => {
      rafId = requestAnimationFrame(animate);
      if (!tabVisible || !activeRef.current) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      // Smooth pointer interpolation
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;

      heroGroup.rotation.y = pointer.x * 0.35 + elapsed * 0.08;
      heroGroup.rotation.x = -pointer.y * 0.25 + Math.sin(elapsed * 0.35) * 0.08;
      heroGroup.position.y = Math.sin(elapsed * 0.65) * 0.16;

      knotMesh.rotation.x = elapsed * 0.22;
      knotMesh.rotation.z = elapsed * 0.15;

      icoWire.rotation.y = -elapsed * 0.09;
      ring1.rotation.z = elapsed * 0.16;
      ring2.rotation.z = -elapsed * 0.11;

      dust.rotation.y = elapsed * 0.025 + pointer.x * 0.06;
      dust.rotation.x = pointer.y * 0.04;

      for (let i = 0; i < nodeCount; i++) {
        const d = nodeData[i];
        const a = d.angle + elapsed * d.speed;
        dummy.position.set(
          Math.cos(a) * d.radius,
          d.y + Math.sin(elapsed * 1.1 + d.phase) * 0.22,
          Math.sin(a) * d.radius * 0.55
        );
        dummy.rotation.set(elapsed * 0.6 + d.phase, elapsed * 0.8 + d.phase, 0);
        dummy.scale.setScalar(d.scale);
        dummy.updateMatrix();
        nodes.setMatrixAt(i, dummy.matrix);
      }
      nodes.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallback) return null;

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 pointer-events-none z-[1] overflow-hidden"
      aria-hidden="true"
    />
  );
}
