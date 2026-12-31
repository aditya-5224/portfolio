import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight, ExternalLink, Mouse } from 'lucide-react';
import { PROJECTS } from '../data/projects.ts';
import ProjectsCorridor3D from './three/ProjectsCorridor3D.js';

export default function Projects() {
  const [sectionActive, setSectionActive] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1); // 1 = forward (Next), -1 = backward (Prev)
  const [reducedMotion, setReducedMotion] = useState(false);
  const swipeStartXRef = useRef(null);
  const swipeStartYRef = useRef(null);
  const horizCooldownRef = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(PROJECTS.map((p) => p.category)));
    return [
      { key: 'All', label: `All · ${PROJECTS.length}` },
      ...unique.map((cat) => ({ key: cat, label: cat })),
    ];
  }, []);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'All') return PROJECTS;
    return PROJECTS.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  const total = filteredProjects.length;
  const safeActiveIndex = Math.min(activeIndex, Math.max(0, total - 1));
  const activeProject = filteredProjects[safeActiveIndex] || null;

  useEffect(() => {
    if (window.location.hash === '#projects') setSectionActive(true);
    const onSectionChange = (e) => {
      if (typeof e.detail?.index === 'number') {
        setSectionActive(e.detail.index === 2);
      }
    };
    window.addEventListener('portfolio:sectionchange', onSectionChange);
    return () => window.removeEventListener('portfolio:sectionchange', onSectionChange);
  }, []);

  const goToProject = useCallback(
    (nextIdx) => {
      const clamped = Math.max(0, Math.min(total - 1, nextIdx));
      if (clamped === safeActiveIndex) return;
      setDirection(clamped > safeActiveIndex ? 1 : -1);
      setActiveIndex(clamped);
    },
    [total, safeActiveIndex]
  );

  const handleFilterChange = useCallback(
    (catKey) => {
      if (catKey === selectedCategory) return;
      setDirection(1);
      setSelectedCategory(catKey);
      setActiveIndex(0);
    },
    [selectedCategory]
  );

  // Keyboard ArrowLeft / ArrowRight ONLY when Page 03 is active (never hijacks ArrowUp/ArrowDown!)
  useEffect(() => {
    if (!sectionActive) return;
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target?.isContentEditable) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToProject(safeActiveIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToProject(safeActiveIndex - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sectionActive, safeActiveIndex, goToProject]);

  // Horizontal trackpad scroll ONLY (never hijacks vertical wheel scrolling!)
  const handleWheel = useCallback(
    (e) => {
      if (!sectionActive) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.4 && Math.abs(e.deltaX) > 26) {
        const now = performance.now();
        if (now < horizCooldownRef.current) return;
        horizCooldownRef.current = now + 720;
        goToProject(safeActiveIndex + (e.deltaX > 0 ? 1 : -1));
      }
    },
    [sectionActive, safeActiveIndex, goToProject]
  );

  const handleTouchStart = useCallback((e) => {
    if (e.touches.length !== 1) return;
    swipeStartXRef.current = e.touches[0].clientX;
    swipeStartYRef.current = e.touches[0].clientY;
  }, []);

  const handleTouchEnd = useCallback(
    (e) => {
      if (swipeStartXRef.current === null || swipeStartYRef.current === null) return;
      const dx = swipeStartXRef.current - e.changedTouches[0].clientX;
      const dy = swipeStartYRef.current - e.changedTouches[0].clientY;
      swipeStartXRef.current = null;
      swipeStartYRef.current = null;
      if (Math.abs(dx) > Math.abs(dy) * 1.35 && Math.abs(dx) > 48) {
        goToProject(safeActiveIndex + (dx > 0 ? 1 : -1));
      }
    },
    [safeActiveIndex, goToProject]
  );

  const counterActive = String(safeActiveIndex + 1).padStart(2, '0');
  const counterTotal = String(total).padStart(2, '0');
  const progressPct = total > 1 ? ((safeActiveIndex + 1) / total) * 100 : 100;

  return (
    <section
      id="projects"
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full h-[100dvh] min-h-[580px] overflow-hidden flex flex-col select-none"
      style={{
        background: 'linear-gradient(135deg, #EFE6D8 0%, #E7DCCA 55%, #DFD1BD 100%)',
      }}
    >
      {/* ════════════════ 3D SUNLIT CORRIDOR BACKGROUND (z-0) ════════════════ */}
      <div className="absolute inset-0 z-0">
        <ProjectsCorridor3D
          projects={filteredProjects}
          activeIndex={safeActiveIndex}
          isActive={sectionActive}
          onSelectProject={goToProject}
        />
      </div>

      {/* Whisper-light upper-left warm sunlit radial sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            'radial-gradient(ellipse 62% 55% at 0% 0%, rgba(255,244,222,0.2) 0%, transparent 72%)',
        }}
      />

      {/* ════════════════ TOP BAND: HEADER & FILTERS (flex-none, z-30) ════════════════ */}
      <header
        className="flex-none relative z-30 flex flex-col items-center px-4"
        style={{ paddingTop: 'clamp(28px, 6vh, 66px)' }}
      >
        <span
          className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[10px] font-bold tracking-[0.2em] uppercase text-[#8A4D30]"
          style={{
            background: 'rgba(250, 245, 238, 0.94)',
            border: '1px solid rgba(194, 109, 69, 0.16)',
            boxShadow: '0 4px 14px rgba(46, 30, 22, 0.05)',
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#C26D45]" />
          MY WORK
        </span>

        <h2
          className="serif mt-1.5 leading-none tracking-tight font-medium text-[#2E1E16]"
          style={{ fontSize: 'clamp(2rem, 3.6vw, 2.95rem)' }}
        >
          Selected <span className="italic font-normal text-[#C26D45]">Projects</span>
        </h2>

        <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
          {categories.map((cat) => {
            const active = selectedCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => handleFilterChange(cat.key)}
                className="px-3.5 py-1 rounded-full text-[11px] font-bold tracking-[0.03em] cursor-pointer transition-colors duration-200"
                style={
                  active
                    ? {
                        background: '#C26D45',
                        color: '#FFFFFF',
                        border: '1px solid #C26D45',
                        boxShadow: '0 4px 12px rgba(194, 109, 69, 0.24)',
                      }
                    : {
                        background: '#FAF5EE',
                        color: '#4F3B30',
                        border: '1px solid rgba(140, 92, 59, 0.16)',
                        boxShadow: '0 4px 12px rgba(46, 30, 22, 0.05)',
                      }
                }
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* ════════════════ MIDDLE BAND: PURE FLEXBOX EXHIBIT STAGE (z-20) ════════════════ */}
      <div className="flex-1 min-h-0 relative z-20 flex items-end justify-center px-4 pb-[14px] pointer-events-none">
        <AnimatePresence mode="wait" initial={false}>
          {activeProject && (
            <motion.div
              key={activeProject.id}
              initial={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: direction > 0 ? 58 : -58, scale: 0.96 }
              }
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: direction > 0 ? -58 : 58, scale: 0.96 }
              }
              transition={{
                duration: reducedMotion ? 0.16 : 0.28,
                ease: [0.4, 0, 0.2, 1],
              }}
              className="pointer-events-auto flex flex-col justify-end items-center h-full"
              style={{
                width: 'clamp(320px, 31vw, 470px)',
                maxHeight: 'min(100%, 490px)',
              }}
            >
              {/* 1. Sleek Honey-Oak 16:9 Monitor Frame */}
              <div
                className="relative w-full aspect-video min-h-0 overflow-hidden"
                style={{
                  flex: '0 1 auto',
                  border: '6px solid #C89E70',
                  borderRadius: '6px',
                  background: '#0C0C0E',
                  boxShadow:
                    '0 16px 34px -10px rgba(52,34,18,0.30), inset 0 0 0 1px rgba(255,244,225,0.35)',
                }}
              >
                <img
                  src={activeProject.screenshot}
                  alt={activeProject.title}
                  className="w-full h-full object-contain bg-[#0C0C0E]"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
                <span
                  className="inline-flex items-center gap-1.5"
                  style={{
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    background: activeProject.status === 'LIVE' ? '#B8DEC6' : '#F3E3CE',
                    color: activeProject.status === 'LIVE' ? '#1F5135' : '#6A462B',
                    fontSize: '10px',
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    padding: '3px 9px',
                    borderRadius: '999px',
                  }}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ background: activeProject.status === 'LIVE' ? '#1F5135' : '#B8643D' }}
                  />
                  {activeProject.status}
                </span>
              </div>

              {/* 2. Honey-Oak Support Neck */}
              <div
                className="flex-none"
                style={{
                  width: '28%',
                  height: 'clamp(8px, 1.8vh, 16px)',
                  background: 'linear-gradient(90deg, #B88B5D 0%, #C9A174 50%, #A87B4E 100%)',
                }}
              />

              {/* 3. Solid Opaque Matte-Ivory Plaster Podium Card */}
              <div
                className="flex-none w-full flex flex-col"
                style={{
                  background: 'linear-gradient(180deg, #F8F2E8 0%, #EFE6D8 100%)',
                  borderRadius: '8px',
                  border: '1px solid rgba(255,255,255,0.75)',
                  boxShadow:
                    '0 22px 42px -12px rgba(62,42,24,0.28), inset 0 1px 0 rgba(255,255,255,0.85)',
                  padding: 'clamp(12px, 1.8vh, 20px) clamp(16px, 1.6vw, 24px)',
                  gap: 'clamp(4px, 0.7vh, 8px)',
                }}
              >
                <h3
                  className="serif font-bold text-[#2B1C14]"
                  style={{ fontSize: 'clamp(1.05rem, 1.35vw, 1.32rem)', lineHeight: 1.15 }}
                >
                  {activeProject.title}
                </h3>
                <p
                  className="font-medium text-[#BC653E]"
                  style={{ fontSize: 'clamp(0.74rem, 0.85vw, 0.84rem)', lineHeight: 1.2 }}
                >
                  {activeProject.subtitle}
                </p>
                <p
                  className="text-[#4F443B]"
                  style={{ fontSize: 'clamp(0.70rem, 0.80vw, 0.79rem)', lineHeight: 1.38 }}
                >
                  {activeProject.description}
                </p>

                <div className="flex flex-wrap gap-[5px] pt-0.5">
                  {activeProject.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full font-semibold text-[#3D3129]"
                      style={{
                        background: '#ECE1D2',
                        border: '1px solid rgba(140, 92, 59, 0.12)',
                        fontSize: 'clamp(10px, 0.7vw, 11.5px)',
                        padding: '2.5px 8px',
                      }}
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-2 mt-1">
                  {activeProject.liveUrl && (
                    <a
                      href={activeProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-bold text-white no-underline transition-colors duration-200 hover:bg-[#AE5E39]"
                      style={{
                        background: '#C26B44',
                        padding: '6px 14px',
                        borderRadius: '999px',
                        fontSize: '11px',
                      }}
                    >
                      <span>Live Demo</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {activeProject.sourceUrl && (
                    <a
                      href={activeProject.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-bold text-[#2B1C14] no-underline transition-colors duration-200 hover:bg-[#FFFFFF]"
                      style={{
                        background: '#FAF5EE',
                        border: '1px solid #D8CBB8',
                        padding: '6px 14px',
                        borderRadius: '999px',
                        fontSize: '11px',
                      }}
                    >
                      <ExternalLink className="w-3 h-3 text-[#8A4D30]" />
                      <span>Source</span>
                    </a>
                  )}
                </div>
              </div>

              {/* 4. Recessed Plaster Kickplate Strip */}
              <div
                className="flex-none"
                style={{
                  width: '92%',
                  height: '7px',
                  background: '#E3D7C6',
                  borderRadius: '0 0 4px 4px',
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ════════════════ BOTTOM BAND: MUSEUM NAVIGATION PILL (flex-none, z-30) ════════════════ */}
      <footer className="flex-none relative z-30 flex items-center justify-center pb-[18px] px-4">
        <div
          className="flex items-center gap-3.5 px-3 py-2 rounded-full"
          style={{
            background: 'rgba(250, 245, 238, 0.94)',
            border: '1px solid rgba(140, 92, 59, 0.16)',
            boxShadow: '0 8px 22px rgba(46, 30, 22, 0.08)',
          }}
        >
          <button
            type="button"
            onClick={() => goToProject(safeActiveIndex - 1)}
            disabled={safeActiveIndex <= 0}
            aria-label="Previous project"
            className="w-8 h-8 rounded-full flex items-center justify-center transition-colors duration-200 cursor-pointer disabled:cursor-not-allowed disabled:opacity-35 hover:bg-[#EFE5D6] text-[#2E1E16]"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="flex flex-col items-center min-w-[126px] sm:min-w-[148px] gap-1.5">
            <span
              className="text-[11px] font-bold tracking-[0.14em] text-[#2E1E16]"
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {counterActive} <span className="text-[#9E8878]">/ {counterTotal}</span>
            </span>

            <div className="relative w-full h-[5px] rounded-full bg-[#E5D7C5] flex items-center overflow-hidden">
              <div
                className="h-full rounded-full bg-[#C26B44] transition-all duration-500 ease-out"
                style={{ width: `${progressPct}%` }}
              />
              <div className="absolute inset-0 flex">
                {filteredProjects.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => goToProject(idx)}
                    aria-label={`Jump to ${p.title}`}
                    className="flex-1 h-full bg-transparent border-0 cursor-pointer p-0"
                  />
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => goToProject(safeActiveIndex + 1)}
            disabled={safeActiveIndex >= total - 1}
            aria-label="Next project"
            className="w-8 h-8 rounded-full flex items-center justify-center transition-colors duration-200 cursor-pointer disabled:cursor-not-allowed disabled:opacity-35 hover:bg-[#EFE5D6] text-[#2E1E16]"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Scroll to explore pill (aligned left of 03 / 07) */}
        <div
          className="pointer-events-none hidden sm:flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-medium tracking-[0.04em] text-[#5A4336]"
          style={{
            position: 'absolute',
            bottom: '1.75rem',
            right: '6.75rem',
            background: 'rgba(250, 245, 238, 0.88)',
            border: '1px solid rgba(140, 92, 59, 0.14)',
            boxShadow: '0 6px 16px rgba(46, 30, 22, 0.06)',
          }}
        >
          <Mouse className="w-3.5 h-3.5 text-[#8A4D30]" strokeWidth={1.8} />
          <span>Scroll to explore</span>
        </div>
      </footer>
    </section>
  );
}
