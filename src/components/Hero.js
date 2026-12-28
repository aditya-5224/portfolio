import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Download, RotateCw } from 'lucide-react';
import WorkspaceDiorama3D from './three/WorkspaceDiorama3D.js';
import { MagneticButton } from './ui/GlassUI.js';

export default function Hero({ personalInfo }) {
  const [heroActive, setHeroActive] = useState(true);

  // Pause 3D render loop when another section is active
  useEffect(() => {
    const onSectionChange = (e) => {
      if (typeof e.detail?.index === 'number') {
        setHeroActive(e.detail.index === 0);
      }
    };
    window.addEventListener('portfolio:sectionchange', onSectionChange);
    return () => window.removeEventListener('portfolio:sectionchange', onSectionChange);
  }, []);

  const handleDownloadResume = useCallback(() => {
    if (!personalInfo.resume) {
      alert('Resume not available');
      return;
    }

    try {
      const binaryString = atob(personalInfo.resume);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      const blob = new Blob([bytes], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${personalInfo.name}_Resume.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading resume:', error);
      alert('Failed to download resume');
    }
  }, [personalInfo]);

  return (
    <section
      id="hero"
      className="relative w-full h-full overflow-y-auto md:overflow-hidden flex flex-col md:flex-row select-none"
      style={{
        background: 'linear-gradient(135deg, #F5EBDF 0%, #EFE2D2 52%, #E8D5C1 100%)',
      }}
    >
      {/* Seamless warm sunlit studio radial accent (no harsh grid) */}
      <div
        aria-hidden="true"
        className="absolute -top-32 -left-24 w-[480px] h-[480px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(255,245,232,0.75) 0%, transparent 70%)',
        }}
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-32 -right-24 w-[520px] h-[520px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(217,181,148,0.28) 0%, transparent 72%)',
        }}
      />

      {/* Top-Right Compact Resume Pill */}
      <div className="absolute top-5 right-5 sm:top-7 sm:right-8 z-30">
        <MagneticButton
          onClick={handleDownloadResume}
          className="glass-light inline-flex items-center gap-2 rounded-full px-4 py-2 text-[10px] sm:text-[11px] font-bold tracking-[0.16em] uppercase text-[#2b221e] hover:text-[#c85a32] cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 text-[#d96b43]" />
          <span>Resume</span>
        </MagneticButton>
      </div>

      {/* ════════════════ LEFT SIDE — Editorial Introduction ════════════════ */}
      <div className="w-full md:w-[40%] lg:w-[38%] flex flex-col justify-center px-7 sm:px-12 md:pl-14 lg:pl-20 md:pr-4 pt-20 pb-2 md:py-0 relative z-20 flex-shrink-0">
        <motion.div
          initial={{ opacity: 0, x: -28 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-md"
        >
          <motion.span
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12, duration: 0.45 }}
            className="glass-light inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[10px] font-bold tracking-[0.18em] uppercase text-[#9d4525] mb-5"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#d96b43] animate-pulse" />
            Available for opportunities
          </motion.span>

          <p className="text-lg sm:text-xl md:text-2xl text-[#5c4d44] mb-1.5 font-medium tracking-tight">
            {personalInfo.name}
          </p>

          <h1 className="text-5xl sm:text-6xl lg:text-[4.25rem] font-serif italic text-[#2b221e] mb-5 leading-[1.03] tracking-tight">
            Software
            <br />
            <span className="text-brand-gradient">Developer</span>
          </h1>

          <p className="text-sm text-[#5c4d44] leading-relaxed mb-7 max-w-sm">
            Crafting scalable full-stack architectures, AI-driven backend systems, and refined interactive web experiences.
          </p>

          <div className="flex items-center gap-3.5 flex-wrap">
            <MagneticButton
              href="#projects"
              className="btn-shimmer inline-flex items-center gap-2 rounded-full px-6 py-3 text-[11px] font-extrabold tracking-[0.16em] uppercase text-white shadow-lg no-underline"
              style={{
                background: 'linear-gradient(135deg, #d96b43 0%, #c85a32 100%)',
                boxShadow: '0 10px 26px rgba(200, 90, 50, 0.28)',
              }}
            >
              <span>Explore Work</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </MagneticButton>

            <MagneticButton
              href="#connect"
              className="glass-light inline-flex items-center gap-2 rounded-full px-5 py-3 text-[11px] font-extrabold tracking-[0.15em] uppercase text-[#2b221e] hover:text-[#c85a32] no-underline"
            >
              Get in Touch
            </MagneticButton>
          </div>
        </motion.div>
      </div>

      {/* ════════════════ RIGHT SIDE — 360° 3D Architectural Workspace ════════════════ */}
      <div className="flex-1 relative min-h-[380px] sm:min-h-[440px] md:min-h-0 md:h-full z-10 pb-16 md:pb-0">
        <WorkspaceDiorama3D
          profilePic={personalInfo.profilePic}
          name={personalInfo.name}
          isActive={heroActive}
        />

        {/* Interactive 360° exploration hint (positioned clear of bottom Navbar) */}
        <div className="pointer-events-none absolute bottom-20 md:bottom-7 right-5 md:right-24 z-20">
          <div className="glass-light inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[10px] font-bold tracking-[0.16em] uppercase text-[#5c4d44]">
            <RotateCw className="w-3 h-3 text-[#d96b43]" />
            <span>Drag to explore 360°</span>
          </div>
        </div>
      </div>
    </section>
  );
}
