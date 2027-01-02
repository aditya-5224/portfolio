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
      className="relative w-full h-full overflow-hidden flex flex-col select-none"
      style={{ background: '#DED0BE' }}
    >
      {/* ════════════════ FULL-STAGE LIVING 3D DIORAMA (ZERO WATERMARKS, ZERO STICKERS!) ════════════════ */}
      <div className="absolute inset-0 z-0">
        <EducationDiorama3D edu={edu} isInView={isInView} />
      </div>

      {/* ════════════════ CENTERED EDITORIAL HEADER (z-20) ════════════════ */}
      <header
        className="relative z-20 flex flex-col items-center text-center px-4 pointer-events-none"
        style={{ paddingTop: 'clamp(36px, 8.8vh, 96px)' }}
      >
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: reducedMotion ? 0 : 0.48, ease: revealEase }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-bold tracking-[0.2em] uppercase text-[#A45936]"
          style={{
            background: 'rgba(239, 232, 222, 0.88)',
            border: '1px solid rgba(154, 122, 96, 0.22)',
            boxShadow: '0 4px 12px rgba(68, 48, 32, 0.06)',
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#BE5E33]" />
          ACADEMIC BACKGROUND
        </motion.span>

        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: reducedMotion ? 0 : 0.56, delay: 0.06, ease: revealEase }}
          className="serif mt-3 text-[#261912] leading-[1.06] tracking-tight font-medium"
          style={{ fontSize: 'clamp(2.2rem, 3.85vw, 3.7rem)' }}
        >
          Education &amp;{' '}
          <span className="italic font-normal text-[#C56336]">Qualification</span>
        </motion.h2>

        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: reducedMotion ? 0 : 0.55, delay: 0.16, ease: revealEase }}
          className="mt-3 h-[2.5px] w-[58px] rounded-full bg-[#CE663F]"
        />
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
        className="pointer-events-none hidden sm:flex items-center gap-2 rounded-full px-4 py-1.5 text-[11px] font-medium tracking-[0.04em] text-[#3A2A20]"
        style={{
          position: 'absolute',
          bottom: '1.75rem',
          right: '6.75rem',
          zIndex: 25,
          background: 'rgba(238, 232, 223, 0.88)',
          border: '1px solid rgba(148, 120, 96, 0.22)',
          boxShadow: '0 6px 18px rgba(58, 40, 26, 0.08)',
        }}
      >
        <Mouse className="w-3.5 h-3.5 text-[#6B4E38]" strokeWidth={1.8} />
        <span>Scroll to explore</span>
      </div>
    </section>
  );
}
