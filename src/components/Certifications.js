import React from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Calendar, ArrowRight } from 'lucide-react';
import { TiltCard3D, AnimatedNumber } from './ui/GlassUI.js';

const companyLogos = {
  'McKinsey & Company': '/mckinsey_logo.png',
  'JPMorgan Chase & Co. (Forage)': '/jpmorgan_logo.png',
  HackerRank: '/hackerrank_logo.png',
};

const deloitteSvg = (
  <svg viewBox="0 0 100 35" className="w-full h-full" fill="white">
    <text x="5" y="24" fontFamily="ui-sans-serif, system-ui" fontSize="18" fontWeight="bold" letterSpacing="-0.5">
      Deloitte
    </text>
    <circle cx="83" cy="21" r="3.5" fill="#86bc25" />
  </svg>
);

const logoBgs = {
  'McKinsey & Company': 'transparent',
  'JPMorgan Chase & Co. (Forage)': 'transparent',
  'Deloitte (Forage)': '#0d0d1a',
  HackerRank: 'transparent',
};

export default function Certifications({ certifications }) {
  if (!certifications || certifications.length === 0) {
    return null;
  }

  return (
    <section
      id="certifications"
      className="w-full h-full overflow-y-auto py-20 px-6 md:px-20 pb-28 flex flex-col justify-start select-none relative"
      style={{
        background: 'linear-gradient(135deg, #fbf6ef 0%, #f4eadf 50%, #efe2d4 100%)',
      }}
    >
      {/* Ambient background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="animate-float-slow absolute -top-24 -left-24 w-72 h-72 rounded-full opacity-75"
          style={{ background: 'radial-gradient(circle, rgba(217,107,67,0.18) 0%, rgba(197,145,99,0.08) 60%, transparent 80%)' }}
        />
        <div
          className="animate-float absolute -bottom-24 -right-16 w-64 h-64 rounded-full opacity-70"
          style={{ background: 'radial-gradient(circle, rgba(197,145,99,0.18) 0%, rgba(217,107,67,0.08) 55%, transparent 80%)' }}
        />
        <div className="absolute inset-0 bg-subtle-grid" />
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto w-full relative z-10">
        {/* Header & Counter */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-12 gap-6">
          <motion.div
            initial={{ opacity: 0, y: -18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
          >
            <span className="glass-light inline-block text-[10px] font-bold tracking-[0.25em] uppercase mb-3 px-4 py-1.5 rounded-full text-brand-red">
              Achievements
            </span>
            <h2 className="text-4xl md:text-5xl font-serif text-gray-900 mt-1">
              My <span className="italic text-brand-gradient">Certifications</span>
            </h2>
            <motion.div
              className="h-[2.5px] mt-4 rounded-full origin-left"
              style={{ background: 'linear-gradient(90deg, #c59163, #d96b43)', width: 64 }}
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.2 }}
            />
            <p className="text-gray-500 text-sm mt-3 max-w-md leading-relaxed">
              Certifications and programs that validate my skills, strengthen my knowledge, and drive my growth.
            </p>
          </motion.div>

          {/* Glass Counter Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.14 }}
          >
            <TiltCard3D
              maxRotate={7}
              liftZ={10}
              className="glass-medium glass-specular flex items-center gap-4 px-6 py-4 min-w-[230px]"
            >
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-orange-500/10 border border-orange-500/20 text-brand-orange relative z-10">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div className="relative z-10">
                <span className="text-3xl font-extrabold text-gray-900 leading-none">
                  <AnimatedNumber value={certifications.length} />
                </span>
                <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wider">
                  Certifications Earned
                </p>
              </div>
            </TiltCard3D>
          </motion.div>
        </div>

        {/* Grid */}
        <div className="grid md:grid-cols-2 gap-7">
          {certifications.map((cert, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
            >
              <TiltCard3D
                maxRotate={6}
                liftZ={12}
                className="glass-elevated glass-specular shimmer-hover group flex flex-col p-6 justify-between h-full"
              >
                {/* Year badge */}
                <div className="glass-light absolute top-4 right-4 z-10 flex items-center gap-1 px-2.5 py-1 rounded-full">
                  <span className="text-[10px] text-brand-orange">★</span>
                  <span className="text-[10px] font-bold text-gray-700 tracking-wider">
                    {cert.year || '2025'}
                  </span>
                </div>

                {/* Main info */}
                <div className="flex gap-4 sm:gap-5 items-start relative z-10 pr-12">
                  <div
                    className="w-20 sm:w-24 h-16 rounded-xl flex items-center justify-center border border-orange-500/15 overflow-hidden flex-shrink-0 shadow-sm"
                    style={{
                      background: logoBgs[cert.organization] || '#0d0d1a',
                      padding: cert.organization === 'Deloitte (Forage)' ? '8px' : '0',
                    }}
                  >
                    {companyLogos[cert.organization] ? (
                      <img
                        src={companyLogos[cert.organization]}
                        alt={cert.organization}
                        className="w-full h-full object-cover rounded-xl"
                        loading="lazy"
                      />
                    ) : cert.organization === 'Deloitte (Forage)' ? (
                      deloitteSvg
                    ) : (
                      <span className="text-white text-xs font-bold text-center px-1">
                        {cert.logo || cert.organization}
                      </span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-gray-900 leading-snug group-hover:text-brand-red transition-colors duration-250">
                      {cert.name}
                    </h3>
                    <p className="text-xs font-semibold mt-1 text-brand-gradient">
                      {cert.organization}
                    </p>
                    <p className="text-gray-600 text-xs mt-2.5 leading-relaxed">
                      {cert.description}
                    </p>
                  </div>
                </div>

                <div className="w-full h-px my-5 bg-gray-900/6 relative z-10" />

                {/* Footer */}
                <div className="flex items-center justify-between relative z-10 gap-3 flex-wrap">
                  {cert.link ? (
                    <a
                      href={cert.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-shimmer inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white shadow-md hover:scale-[1.03] transition-transform no-underline"
                      style={{ background: 'linear-gradient(135deg, #d96b43, #c85a32)' }}
                    >
                      View Certificate
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold text-gray-500 bg-gray-900/5">
                      <ShieldCheck className="w-3.5 h-3.5 text-brand-orange" />
                      Verified Program
                    </span>
                  )}

                  <div className="flex items-center gap-1.5 text-gray-400">
                    <Calendar className="w-3.5 h-3.5" />
                    <span className="text-[11px] font-semibold">{cert.date}</span>
                  </div>
                </div>
              </TiltCard3D>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
