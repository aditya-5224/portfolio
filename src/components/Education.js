import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Mouse } from 'lucide-react';
import EducationDiorama3D from './three/EducationDiorama3D.js';

const DEFAULT_EDUCATION = {
  id: 'btech-cs-ai',
  title: 'Bachelor of Technology in Computer Science',
  institution: 'Pranveer Singh Institute of Technology, Kanpur, Uttar Pradesh',
  range: '2025–2029',
  activeYearIndex: 1,
  years: ['Yr 1', 'Yr 2', 'Yr 3', 'Yr 4'],
  rows: [
    { label: 'DURATION', value: '2025 – 2029' },
    { label: 'DEGREE', value: 'B.Tech (CS-AI)' },
    { label: 'FOCUS AREA', value: 'Data Structures, Algorithms, AI/ML, Web Development' },
    { label: 'CGPA', value: '8.9 / 10' },
    { label: 'STATUS', value: 'Pursuing' },
  ],
};

export default function Education({ education }) {
  const sectionRef = useRef(null);
  const [isInView, setIsInView] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const edu = useMemo(
    () => ({
      ...DEFAULT_EDUCATION,
      ...(education?.[0]?.degree ? { title: education[0].degree } : {}),
      ...(education?.[0]?.institution ? { institution: education[0].institution } : {}),
    }),
    [education]
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        setIsInView(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const revealEase = [0.22, 1, 0.36, 1];

  return (
    <section
      id="education"
      ref={sectionRef}
      className="relative w-full h-[100dvh] overflow-hidden flex flex-col select-none"
      style={{ background: '#ECE2D4' }}
    >
      {/* ════════════════ FULL-STAGE LIVING 3D DIORAMA (ZERO WATERMARKS, ZERO STICKERS!) ════════════════ */}
      <div className="absolute inset-0 z-0">
        <EducationDiorama3D edu={edu} isInView={isInView} />
      </div>

      {/* ════════════════ CENTERED EDITORIAL HEADER (z-20) ════════════════ */}
      <header
        className="relative z-20 flex flex-col items-center text-center px-4 pointer-events-none"
        style={{ paddingTop: 'clamp(42px, 8.5vh, 88px)' }}
      >
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: reducedMotion ? 0 : 0.48, ease: revealEase }}
          className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[10px] font-bold tracking-[0.2em] uppercase text-[#B57252]"
          style={{
            background: 'rgba(250, 245, 238, 0.92)',
            border: '1px solid rgba(196, 112, 77, 0.16)',
            boxShadow: '0 4px 14px rgba(45, 33, 26, 0.05)',
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#C4704D]" />
          ACADEMIC BACKGROUND
        </motion.span>

        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: reducedMotion ? 0 : 0.56, delay: 0.06, ease: revealEase }}
          className="serif mt-2.5 text-[#2D211A] leading-[1.06] tracking-tight font-medium"
          style={{ fontSize: 'clamp(1.9rem, 3.6vw, 3.15rem)' }}
        >
          Education &amp;{' '}
          <span className="italic font-normal text-[#C4704D]">Qualification</span>
        </motion.h2>

        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: reducedMotion ? 0 : 0.55, delay: 0.16, ease: revealEase }}
          className="mt-2.5 h-[2px] w-[44px] rounded-full bg-[#C4704D]"
        />

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: reducedMotion ? 0 : 0.5, delay: 0.22, ease: revealEase }}
          className="mt-2.5 max-w-[540px] text-[#7E6C5E] leading-relaxed"
          style={{ fontSize: 'clamp(0.76rem, 0.92vw, 0.9rem)' }}
        >
          My academic journey building a strong foundation in computer science, systems engineering, and problem solving.
        </motion.p>
      </header>

      {/* Accessible semantic mirror */}
      <div className="sr-only">
        <h3>{edu.title}</h3>
        <p>{edu.institution}</p>
        <dl>
          {edu.rows.map((r) => (
            <div key={r.label}>
              <dt>{r.label}</dt>
              <dd>{r.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* ════════════════ SCROLL TO EXPLORE PILL (Left of 05 / 07) ════════════════ */}
      <div
        className="pointer-events-none hidden sm:flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-medium tracking-[0.04em] text-[#5A4336]"
        style={{
          position: 'absolute',
          bottom: '1.75rem',
          right: '6.75rem',
          zIndex: 25,
          background: 'rgba(250, 245, 238, 0.88)',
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
