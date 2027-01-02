import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Mouse, RotateCcw } from 'lucide-react';
import ProblemSolvingDiorama3D from './three/ProblemSolvingDiorama3D.js';

/* ── Authentic Crisp SVG Brand Icons ── */
function LeetCodeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] flex-shrink-0" aria-hidden="true">
      <path
        d="M13.48 2.94a1 1 0 0 1 1.41 0l1.42 1.42a1 1 0 0 1-1.42 1.41l-.71-.7-6.36 6.36a1 1 0 0 0 0 1.41l6.36 6.36.71-.7a1 1 0 0 1 1.42 1.41l-1.42 1.42a1 1 0 0 1-1.41 0l-7.07-7.07a3 3 0 0 1 0-4.25l7.07-7.07Z"
        fill="#2E1E16"
      />
      <path
        d="M16.1 8.1a1 1 0 0 1 1.41 0l2.12 2.12a2.5 2.5 0 0 1 0 3.54l-2.12 2.12a1 1 0 0 1-1.41-1.41l1.41-1.42a.5.5 0 0 0 0-.7l-1.41-1.42a1 1 0 0 1 0-1.41Z"
        fill="#E69A28"
      />
      <rect x="9.5" y="11" width="7.2" height="2" rx="1" fill="#8C8C8C" />
    </svg>
  );
}

function GeeksforGeeksIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] flex-shrink-0" aria-hidden="true">
      <path
        d="M11.6 12c0 2.1-1.7 3.8-3.8 3.8S4 14.1 4 12s1.7-3.8 3.8-3.8c1.1 0 2.1.5 2.8 1.2l-1.4 1.3a1.9 1.9 0 0 0-1.4-.6c-1.1 0-1.9.8-1.9 1.9s.8 1.9 1.9 1.9c.9 0 1.6-.6 1.8-1.4H7.8v-1.8h3.8v1.3Zm.8 0c0 2.1 1.7 3.8 3.8 3.8s3.8-1.7 3.8-3.8-1.7-3.8-3.8-3.8c-1.1 0-2.1.5-2.8 1.2l1.4 1.3c.3-.4.8-.6 1.4-.6 1.1 0 1.9.8 1.9 1.9s-.8 1.9-1.9 1.9c-.9 0-1.6-.6-1.8-1.4h1.8v-1.8h-3.8v1.3Z"
        fill="#2F8D46"
      />
    </svg>
  );
}

function CodeforcesIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] flex-shrink-0" aria-hidden="true">
      <rect x="3" y="10" width="4.6" height="10" rx="1.2" fill="#F4C141" />
      <rect x="9.7" y="4" width="4.6" height="16" rx="1.2" fill="#3B82C4" />
      <rect x="16.4" y="12" width="4.6" height="8" rx="1.2" fill="#C64B45" />
    </svg>
  );
}

function HackerRankIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] flex-shrink-0" aria-hidden="true">
      <path
        d="M12 2.2 20.5 7v10L12 21.8 3.5 17V7L12 2.2Z"
        fill="#1BA94C"
      />
      <path
        d="M9 7.6h1.7v3.6h2.6V7.6H15v8.8h-1.7v-3.6h-2.6v3.6H9V7.6Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

const PLATFORM_PILLS = [
  {
    key: 'leetcode',
    label: 'LeetCode',
    url: 'https://leetcode.com/u/aditya-5224/',
    Icon: LeetCodeIcon,
  },
  {
    key: 'geeksforgeeks',
    label: 'GeeksforGeeks',
    url: 'https://www.geeksforgeeks.org/profile/vegeta5224?tab=activity',
    Icon: GeeksforGeeksIcon,
  },
  {
    key: 'codeforces',
    label: 'CodeForces',
    url: 'https://codeforces.com/profile/yadi.tya5224',
    Icon: CodeforcesIcon,
  },
  {
    key: 'hackerrank',
    label: 'HackerRank',
    url: 'https://www.hackerrank.com/profile/vegetaa',
    Icon: HackerRankIcon,
  },
];

export default function CodingStats() {
  const sectionRef = useRef(null);
  const [sectionActive, setSectionActive] = useState(false);
  const [inView, setInView] = useState(false);
  const [hasTriggered, setHasTriggered] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Track prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Track active slide from FullPageScroll (ensures Page 02 stays blank while on Page 01)
  useEffect(() => {
    if (window.location.hash === '#coding-stats') {
      setSectionActive(true);
    }
    const onSectionChange = (e) => {
      if (e.detail?.hash) {
        setSectionActive(e.detail.hash === '#coding-stats');
      } else if (typeof e.detail?.index === 'number') {
        setSectionActive(e.detail.index === 1);
      }
    };
    window.addEventListener('portfolio:sectionchange', onSectionChange);
    return () => window.removeEventListener('portfolio:sectionchange', onSectionChange);
  }, []);

  // IntersectionObserver threshold >= 35%
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry && entry.intersectionRatio >= 0.35) {
          setInView(true);
        }
      },
      { threshold: [0, 0.35, 0.65] }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Trigger Live Curation EVERY time the user scrolls onto Page 02 (and reset when leaving)
  useEffect(() => {
    if (reducedMotion) {
      setHasTriggered(true);
      return;
    }
    if (sectionActive && inView) {
      const timer = setTimeout(() => {
        setHasTriggered(true);
      }, 110);
      return () => clearTimeout(timer);
    }
    if (!sectionActive) {
      setHasTriggered(false);
    }
  }, [sectionActive, inView, reducedMotion]);

  // Quiet dev/test replay hook
  const replayCuration = useCallback(() => {
    setHasTriggered(true);
    setReplayKey((k) => k + 1);
  }, []);

  useEffect(() => {
    window.replayCuration = replayCuration;
    return () => {
      if (window.replayCuration === replayCuration) {
        delete window.replayCuration;
      }
    };
  }, [replayCuration]);

  const showEditorial = hasTriggered || reducedMotion;
  const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

  return (
    <section
      id="coding-stats"
      ref={sectionRef}
      className="relative w-full h-full overflow-hidden select-none"
      style={{
        background: 'linear-gradient(135deg, #F6EDE2 0%, #EFE2D3 52%, #E7D5C1 100%)',
      }}
    >
      {/* Subtle diagonal sunlit studio shaft accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-20 w-[540px] h-[540px] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(255,248,236,0.72) 0%, transparent 70%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            'linear-gradient(118deg, transparent 10%, rgba(162,126,95,0.12) 13%, transparent 17%, transparent 25%, rgba(162,126,95,0.09) 28%, transparent 33%)',
        }}
      />

      {/* ════════════════ FULL-BLEED 3D MUSEUM DIORAMA ════════════════ */}
      <div className="absolute inset-0 z-10">
        <ProblemSolvingDiorama3D
          shouldAnimate={hasTriggered}
          isActive={sectionActive}
          replayKey={replayKey}
        />
      </div>

      {/* ════════════════ LEFT EDITORIAL COLUMN ════════════════ */}
      <div
        className="relative z-20 h-full flex flex-col justify-center px-7 sm:px-12 md:pl-14 lg:pl-20 max-w-[390px] lg:max-w-[430px] pointer-events-none"
        style={{ perspective: '950px' }}
      >
        <div className="pointer-events-auto" style={{ transformStyle: 'preserve-3d' }}>
          {/* Eyebrow Pill — subtle 3D fold-in */}
          <motion.span
            initial={{ opacity: 0, rotateX: -35, y: -8, z: -28 }}
            animate={
              showEditorial
                ? { opacity: 1, rotateX: 0, y: 0, z: 0 }
                : { opacity: 0, rotateX: -35, y: -8, z: -28 }
            }
            transition={{ duration: reducedMotion ? 0 : 0.55, ease: EDITORIAL_EASE }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[10px] font-bold tracking-[0.18em] uppercase text-[#8A4D30] mb-4"
            style={{
              background: 'rgba(250, 245, 238, 0.9)',
              border: '1px solid rgba(194, 109, 69, 0.16)',
              boxShadow: '0 6px 18px rgba(46, 30, 22, 0.06)',
              transformOrigin: 'left center',
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#C26D45]" />
            COMPETITIVE PROGRAMMING
          </motion.span>

          {/* Editorial Serif Heading — 3D written unfold with unclipped 'g' descender */}
          <div className="overflow-visible pb-2" style={{ transformStyle: 'preserve-3d' }}>
            <motion.h2
              initial={{
                opacity: 0,
                rotateX: 28,
                rotateY: -12,
                y: 12,
                clipPath: 'inset(-10% 100% -24% 0%)',
              }}
              animate={
                showEditorial
                  ? {
                      opacity: 1,
                      rotateX: 0,
                      rotateY: 0,
                      y: 0,
                      clipPath: 'inset(-10% -6% -24% 0%)',
                    }
                  : {
                      opacity: 0,
                      rotateX: 28,
                      rotateY: -12,
                      y: 12,
                      clipPath: 'inset(-10% 100% -24% 0%)',
                    }
              }
              transition={{
                duration: reducedMotion ? 0 : 0.72,
                delay: reducedMotion ? 0 : 0.08,
                ease: EDITORIAL_EASE,
              }}
              className="serif text-5xl sm:text-[3.5rem] lg:text-[4.15rem] leading-[1.09] tracking-tight font-medium text-[#2E1E16] pb-2"
              style={{ transformOrigin: 'left center' }}
            >
              Problem
              <br />
              <motion.span
                initial={{ opacity: 0, rotateY: -22, x: -12 }}
                animate={
                  showEditorial
                    ? { opacity: 1, rotateY: 0, x: 0 }
                    : { opacity: 0, rotateY: -22, x: -12 }
                }
                transition={{
                  duration: reducedMotion ? 0 : 0.68,
                  delay: reducedMotion ? 0 : 0.24,
                  ease: EDITORIAL_EASE,
                }}
                className="inline-block italic font-normal text-[#C26D45] pb-1.5"
                style={{ transformOrigin: 'left center' }}
              >
                Solving
              </motion.span>
            </motion.h2>
          </div>

          {/* Subtitle Caption */}
          <motion.p
            initial={{ opacity: 0, rotateX: 22, x: -14 }}
            animate={
              showEditorial
                ? { opacity: 1, rotateX: 0, x: 0 }
                : { opacity: 0, rotateX: 22, x: -14 }
            }
            transition={{
              duration: reducedMotion ? 0 : 0.56,
              delay: reducedMotion ? 0 : 0.36,
              ease: EDITORIAL_EASE,
            }}
            className="mt-2.5 text-[13px] sm:text-sm font-medium text-[#4F3B30] tracking-tight"
            style={{ transformOrigin: 'left center' }}
          >
            Aditya Yadav · @vegeta · PSIT Kanpur, India
          </motion.p>

          {/* Four Stacked Soft-Cream Capsule Pill Links (3D entrance, NO hover lift/scale!) */}
          <div className="mt-6 flex flex-col gap-2.5 w-[212px] sm:w-[228px]" style={{ transformStyle: 'preserve-3d' }}>
            {PLATFORM_PILLS.map((pill, idx) => {
              const IconComp = pill.Icon;
              return (
                <motion.a
                  key={pill.key}
                  href={pill.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, rotateY: -26, x: -24, z: -20 }}
                  animate={
                    showEditorial
                      ? { opacity: 1, rotateY: 0, x: 0, z: 0 }
                      : { opacity: 0, rotateY: -26, x: -24, z: -20 }
                  }
                  transition={{
                    duration: reducedMotion ? 0 : 0.58,
                    delay: reducedMotion ? 0 : 0.42 + idx * 0.1,
                    ease: EDITORIAL_EASE,
                  }}
                  className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-full text-[13px] font-semibold text-[#2E1E16] no-underline transition-colors duration-200 hover:bg-[#FFFFFF] hover:border-[#C26D45]/35"
                  style={{
                    background: '#FAF5EE',
                    border: '1px solid rgba(140, 92, 59, 0.14)',
                    boxShadow:
                      '0 6px 16px rgba(46, 30, 22, 0.065), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
                    transformOrigin: 'left center',
                  }}
                >
                  <span className="flex items-center gap-2.5">
                    <IconComp />
                    <span>{pill.label}</span>
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#8A4D30]" strokeWidth={2} />
                </motion.a>
              );
            })}
          </div>
        </div>
      </div>

      {/* ════════════════ QUIET REPLAY HOOK (Bottom-Left) ════════════════ */}
      <button
        type="button"
        onClick={replayCuration}
        title="Replay curation sequence"
        aria-label="Replay curation sequence"
        className="absolute bottom-6 left-6 z-30 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-[#5A4336]/75 hover:text-[#2E1E16] transition-colors cursor-pointer"
        style={{
          background: 'rgba(250, 245, 238, 0.7)',
          border: '1px solid rgba(140, 92, 59, 0.14)',
        }}
      >
        <RotateCcw className="w-3 h-3" />
        <span>Replay</span>
      </button>

      {/* ════════════════ SCROLL TO EXPLORE PILL (Left of 02 / 07) ════════════════ */}
      <div
        className="pointer-events-none hidden sm:flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-medium tracking-[0.04em] text-[#5A4336]"
        style={{
          position: 'absolute',
          bottom: '1.75rem',
          right: '6.75rem',
          zIndex: 30,
          background: 'rgba(250, 245, 238, 0.82)',
          border: '1px solid rgba(140, 92, 59, 0.14)',
          boxShadow: '0 6px 16px rgba(46, 30, 22, 0.06)',
        }}
      >
        <Mouse className="w-3.5 h-3.5 text-[#8A4D30]" strokeWidth={1.8} />
        <span>Scroll to explore</span>
      </div>
    </section>
  );
}
