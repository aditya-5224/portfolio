import React from 'react';
import { motion } from 'motion/react';
import { CalendarRange, University, Sparkles, BookMarked, GraduationCap } from 'lucide-react';
import { TiltCard3D, AnimatedNumber } from './ui/GlassUI.js';

const RED = '#d96b43';

function InfoRow({ icon, label, value, delay }) {
  return (
    <motion.div
      className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 py-3 border-b border-dashed border-gray-900/8 last:border-b-0"
      initial={{ opacity: 0, x: -16 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45, delay }}
    >
      <div className="flex items-center gap-3 sm:w-36 flex-shrink-0">
        <span style={{ color: RED }}>{icon}</span>
        <span className="text-xs font-bold uppercase tracking-wider text-gray-400">{label}</span>
      </div>
      <span className="text-sm font-semibold text-gray-800">{value}</span>
    </motion.div>
  );
}

export default function Education({ education }) {
  const edu = education?.[0] || {
    degree: 'Bachelor of Technology in Computer Science',
    institution: 'Pranveer Singh Institute of Technology, Kanpur, Uttar Pradesh',
    year: '2025 - 2029',
  };

  return (
    <section
      id="education"
      className="w-full h-full overflow-y-auto relative select-none flex flex-col justify-center py-20 pb-28"
      style={{ background: 'linear-gradient(135deg, #fbf6ef 0%, #f4eadf 50%, #efe2d4 100%)' }}
    >
      {/* Subtle Ambient Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="animate-float-slow absolute -top-24 -left-24 w-72 h-72 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(255,82,82,0.12) 0%, transparent 70%)' }}
        />
        <div
          className="animate-float absolute -bottom-20 -right-16 w-80 h-80 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(255,122,0,0.10) 0%, transparent 70%)' }}
        />
        <div className="absolute inset-0 bg-subtle-grid" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-5xl w-full mx-auto px-6 md:px-14 flex flex-col gap-10">
        {/* Header Row */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="flex flex-col gap-3">
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="glass-light inline-flex items-center gap-2 self-start px-4 py-1.5 rounded-full text-[10px] font-bold tracking-[0.2em] uppercase text-brand-red"
            >
              <GraduationCap className="w-3.5 h-3.5" />
              Academic Background
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.08 }}
              className="text-4xl md:text-5xl font-serif font-bold text-gray-900 leading-tight"
            >
              Education & <span className="italic text-brand-gradient">Qualification</span>
            </motion.h2>

            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="h-[2.5px] w-16 rounded-full origin-left"
              style={{ background: 'linear-gradient(90deg, #c59163, #d96b43)' }}
            />

            <p className="text-gray-500 text-sm max-w-sm leading-relaxed mt-1">
              My academic journey building a strong foundation in computer science, systems engineering, and problem solving.
            </p>
          </div>

          {/* Refined 3D Academic Glass Medallion */}
          <TiltCard3D
            maxRotate={10}
            liftZ={18}
            className="glass-elevated glass-specular w-44 h-44 sm:w-52 sm:h-52 rounded-full flex items-center justify-center p-6 flex-shrink-0 mx-auto md:mx-0"
          >
            <div
              className="absolute inset-3 rounded-full border border-dashed border-brand-red/20 pointer-events-none"
              aria-hidden="true"
            />
            <img
              src="/graduation_cap.png"
              alt="Academic Excellence"
              className="w-full h-full object-contain relative z-10 drop-shadow-md transition-transform duration-500"
              style={{ transform: 'translateZ(20px)' }}
            />
          </TiltCard3D>
        </div>

        {/* Timeline + Elevated Glass Card */}
        <motion.div
          className="flex items-start gap-4 sm:gap-6"
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.14 }}
        >
          {/* Timeline rail */}
          <div className="hidden sm:flex flex-col items-center flex-shrink-0 pt-3">
            <div
              className="w-11 h-11 rounded-full flex items-center justify-center text-white shadow-lg"
              style={{ background: 'linear-gradient(135deg, #c59163, #d96b43)' }}
            >
              <GraduationCap className="w-5 h-5" />
            </div>
            <motion.div
              className="w-[2px] mt-2 rounded-full origin-top"
              style={{ background: 'linear-gradient(to bottom, #d96b43, transparent)', minHeight: 90 }}
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.75, delay: 0.25 }}
            />
          </div>

          {/* 3D Glass Card */}
          <TiltCard3D
            maxRotate={5}
            liftZ={12}
            className="glass-elevated glass-specular shimmer-hover flex-1 p-6 md:p-8"
          >
            <div className="flex flex-col md:flex-row gap-6 relative z-10">
              {/* Left: Degree details */}
              <div className="flex-1">
                <div className="flex items-start gap-4 mb-5">
                  <div className="w-13 h-13 rounded-2xl flex items-center justify-center flex-shrink-0 bg-brand-red/8 border border-brand-red/18 text-brand-red">
                    <University className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg md:text-xl font-bold text-gray-900 leading-snug">
                      {edu.degree}
                    </h3>
                    <p className="text-sm mt-1 font-semibold text-brand-gradient">
                      {edu.institution}
                    </p>
                  </div>
                </div>

                <div>
                  <InfoRow icon={<CalendarRange size={16} strokeWidth={2} />} label="Duration" value={edu.year} delay={0.1} />
                  <InfoRow icon={<University size={16} strokeWidth={2} />} label="Degree" value="B.Tech (CSE)" delay={0.16} />
                  <InfoRow
                    icon={<Sparkles size={16} strokeWidth={2} />}
                    label="Focus Area"
                    value="Data Structures, Algorithms, AI/ML, Web Development"
                    delay={0.22}
                  />
                  <InfoRow icon={<BookMarked size={16} strokeWidth={2} />} label="Status" value="Pursuing" delay={0.28} />
                </div>
              </div>

              {/* Right: Batch Counter Card */}
              <div className="flex md:flex-col items-center justify-center gap-3">
                <div className="glass-medium p-5 text-center min-w-[148px]">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 mb-1">
                    Batch
                  </p>
                  <p className="text-xl font-extrabold text-brand-gradient tracking-tight">
                    <AnimatedNumber value={2025} duration={900} /> - <AnimatedNumber value={2029} duration={900} />
                  </p>
                  <div className="mt-3 h-1.5 rounded-full overflow-hidden bg-brand-red/10">
                    <motion.div
                      className="h-full rounded-full origin-left"
                      style={{ background: 'linear-gradient(90deg, #c59163, #d96b43)' }}
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 0.25 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.9, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                  <p className="text-[11px] font-medium text-gray-400 mt-1.5">Year 1 / 4</p>
                </div>

                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-emerald-500/10 border border-emerald-500/20 text-emerald-600">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Pursuing
                </div>
              </div>
            </div>
          </TiltCard3D>
        </motion.div>
      </div>
    </section>
  );
}
