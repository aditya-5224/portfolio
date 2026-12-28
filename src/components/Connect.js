import React, { useState, useEffect, useRef } from 'react';
import { motion, useMotionValue, useTransform, useSpring, AnimatePresence } from 'motion/react';
import { Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { TiltCard3D, MagneticButton } from './ui/GlassUI.js';

/* ─────────────────────────────────────────────────────────────────
   INTERACTIVE 3D KITTY COMPONENT (rAF-throttled & section-aware!)
   ───────────────────────────────────────────────────────────────── */
function InteractiveKitty() {
  const containerRef = useRef(null);
  const rafRef = useRef(0);
  const isActiveRef = useRef(false);
  const [isWinking, setIsWinking] = useState(false);
  const [isTwitched, setIsTwitched] = useState(false);
  const [isEnvelopeHovered, setIsEnvelopeHovered] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Tuned spring physics for silky, natural interpolation
  const rotateX = useSpring(useTransform(mouseY, [-350, 350], [14, -14]), { stiffness: 130, damping: 20 });
  const rotateY = useSpring(useTransform(mouseX, [-350, 350], [-14, 14]), { stiffness: 130, damping: 20 });
  const headShiftX = useSpring(useTransform(mouseX, [-350, 350], [-4, 4]), { stiffness: 120, damping: 22 });
  const headShiftY = useSpring(useTransform(mouseY, [-350, 350], [-3, 3]), { stiffness: 120, damping: 22 });
  const pupilX = useSpring(useTransform(mouseX, [-350, 350], [-5.5, 5.5]), { stiffness: 200, damping: 22 });
  const pupilY = useSpring(useTransform(mouseY, [-350, 350], [-4.5, 4.5]), { stiffness: 200, damping: 22 });
  const whiskerRotate = useSpring(useTransform(mouseX, [-350, 350], [-6, 6]), { stiffness: 100, damping: 16 });

  // Track whether Connect section is active (avoids running work off-screen)
  useEffect(() => {
    const onSectionChange = (e) => {
      isActiveRef.current = e.detail?.hash === '#connect' || e.detail?.index === 6;
      if (!isActiveRef.current) {
        mouseX.set(0);
        mouseY.set(0);
      }
    };
    window.addEventListener('portfolio:sectionchange', onSectionChange);
    return () => window.removeEventListener('portfolio:sectionchange', onSectionChange);
  }, [mouseX, mouseY]);

  // Subtle idle wink and ear twitch
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    const interval = setInterval(() => {
      if (!isActiveRef.current) return;
      const rand = Math.random();
      if (rand < 0.4) {
        setIsWinking(true);
        setTimeout(() => setIsWinking(false), 280);
      } else if (rand < 0.72) {
        setIsTwitched(true);
        setTimeout(() => setIsTwitched(false), 380);
      }
    }, 4200);

    return () => clearInterval(interval);
  }, []);

  // rAF-throttled pointer tracking (desktop only)
  useEffect(() => {
    let pendingEvent = null;

    const flush = () => {
      rafRef.current = 0;
      const e = pendingEvent;
      if (!e || !containerRef.current || !isActiveRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const limit = 480;
      mouseX.set(Math.max(Math.min(e.clientX - centerX, limit), -limit));
      mouseY.set(Math.max(Math.min(e.clientY - centerY, limit), -limit));
    };

    const handlePointerMove = (e) => {
      if (e.pointerType === 'touch' || !isActiveRef.current) return;
      pendingEvent = e;
      if (!rafRef.current) rafRef.current = requestAnimationFrame(flush);
    };

    const handlePointerLeave = () => {
      mouseX.set(0);
      mouseY.set(0);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [mouseX, mouseY]);

  return (
    <div
      ref={containerRef}
      className="relative flex flex-col items-center justify-center w-full max-w-[390px] h-[360px] sm:h-[400px] select-none"
      style={{ perspective: 1200 }}
    >
      {/* Subtle glass pedestal aura behind kitty */}
      <div
        aria-hidden="true"
        className="glass-light absolute w-[260px] h-[260px] sm:w-[300px] sm:h-[300px] rounded-full pointer-events-none opacity-65"
        style={{
          background:
            'radial-gradient(circle at 35% 30%, rgba(255,255,255,0.85), rgba(255,122,0,0.06) 65%, rgba(255,82,82,0.08))',
        }}
      />

      <motion.div
        className="relative flex flex-col items-center justify-center z-10 will-change-transform"
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Ground shadow */}
        <motion.div
          className="absolute -bottom-5 w-44 h-4 bg-gray-900/12 rounded-full blur-md"
          animate={{ scale: [1, 1.08, 1], opacity: [0.45, 0.28, 0.45] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Vector Kitty */}
        <motion.svg
          width="250"
          height="270"
          viewBox="0 0 260 280"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ transformStyle: 'preserve-3d', transform: 'translateZ(20px)' }}
          animate={{ y: [0, -7, 0] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          {/* Tail */}
          <motion.path
            d="M 195 218 C 215 218, 240 210, 245 185 C 248 165, 230 155, 225 165 C 220 175, 232 188, 230 198 C 228 212, 202 216, 195 218"
            stroke="#2d3139"
            strokeWidth="10"
            strokeLinecap="round"
            fill="none"
            animate={{ rotate: [0, 9, -7, 0] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '195px', originY: '218px' }}
          />

          {/* Body */}
          <path d="M 60 220 C 60 160, 200 160, 200 220 C 200 260, 60 260, 60 220 Z" fill="#3f4451" />
          <path d="M 75 220 C 75 180, 185 180, 185 220 C 185 250, 75 250, 75 220 Z" fill="#2d3139" />

          {/* Head with subtle parallax shift */}
          <motion.g style={{ x: headShiftX, y: headShiftY }}>
            {/* Left Ear */}
            <motion.path
              d="M 50 110 L 42 30 L 95 65 Z"
              fill="#2d3139"
              animate={isTwitched ? { rotate: [0, -10, 4, 0] } : {}}
              transition={{ duration: 0.38 }}
              style={{ originX: '70px', originY: '85px' }}
            />
            <motion.path
              d="M 55 100 L 50 45 L 85 70 Z"
              fill="#1e2129"
              animate={isTwitched ? { rotate: [0, -10, 4, 0] } : {}}
              transition={{ duration: 0.38 }}
              style={{ originX: '70px', originY: '85px' }}
            />

            {/* Right Ear */}
            <path d="M 210 110 L 218 30 L 165 65 Z" fill="#2d3139" />
            <path d="M 205 100 L 210 45 L 175 70 Z" fill="#1e2129" />

            {/* Head base */}
            <ellipse cx="130" cy="115" rx="85" ry="70" fill="#3f4451" />
            <ellipse cx="130" cy="115" rx="78" ry="63" fill="#2d3139" />

            {/* Mask */}
            <path
              d="M 68 115 C 68 85, 120 85, 130 100 C 140 85, 192 85, 192 115 C 192 145, 140 145, 130 135 C 120 145, 68 145, 68 115 Z"
              fill="#1e2129"
            />

            {/* Left Eye */}
            {isWinking ? (
              <path d="M 82 115 Q 102 125 122 115" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" fill="none" />
            ) : (
              <ellipse cx="102" cy="115" rx="20" ry="18" fill="#ffffff" />
            )}

            {/* Right Eye */}
            <ellipse cx="158" cy="115" rx="20" ry="18" fill="#ffffff" />

            {/* Pupils */}
            {!isWinking && (
              <>
                <motion.ellipse cx="102" cy="115" rx="11" ry="12" fill="#1e2129" style={{ x: pupilX, y: pupilY }} />
                <motion.circle cx="106" cy="111" r="4" fill="#ffffff" style={{ x: pupilX, y: pupilY }} />
              </>
            )}
            <motion.ellipse cx="158" cy="115" rx="11" ry="12" fill="#1e2129" style={{ x: pupilX, y: pupilY }} />
            <motion.circle cx="162" cy="111" r="4" fill="#ffffff" style={{ x: pupilX, y: pupilY }} />

            {/* Nose & Smile */}
            <path d="M 125 125 L 135 125 L 130 129 Z" fill="#ff758f" />
            <path
              d="M 124 133 C 127 136, 130 136, 130 133 C 130 136, 133 136, 136 133"
              stroke="#ff758f"
              strokeWidth="2.2"
              strokeLinecap="round"
              fill="none"
            />

            {/* Whiskers */}
            <motion.g style={{ originX: '70px', originY: '125px', rotate: whiskerRotate }}>
              <line x1="72" y1="120" x2="35" y2="114" stroke="#4a505e" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="70" y1="126" x2="30" y2="126" stroke="#4a505e" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="72" y1="132" x2="35" y2="138" stroke="#4a505e" strokeWidth="2.5" strokeLinecap="round" />
            </motion.g>
            <motion.g style={{ originX: '190px', originY: '125px', rotate: whiskerRotate }}>
              <line x1="188" y1="120" x2="225" y2="114" stroke="#4a505e" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="190" y1="126" x2="230" y2="126" stroke="#4a505e" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="188" y1="132" x2="225" y2="138" stroke="#4a505e" strokeWidth="2.5" strokeLinecap="round" />
            </motion.g>
          </motion.g>

          {/* Interactive Envelope */}
          <motion.g
            onMouseEnter={() => setIsEnvelopeHovered(true)}
            onMouseLeave={() => setIsEnvelopeHovered(false)}
            onClick={() => setIsEnvelopeHovered((v) => !v)}
            className="cursor-pointer"
          >
            <rect x="85" y="175" width="90" height="60" rx="3" fill="#eaecef" />
            {isEnvelopeHovered ? (
              <>
                <motion.path
                  initial={{ d: 'M 85 175 L 130 210 L 175 175 Z' }}
                  animate={{ d: 'M 85 175 L 130 146 L 175 175 Z' }}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                  fill="#a8dadc"
                />
                <motion.g
                  initial={{ y: 0 }}
                  animate={{ y: -36 }}
                  transition={{ type: 'spring', stiffness: 240, damping: 14 }}
                >
                  <rect x="90" y="160" width="80" height="50" rx="4" fill="#ffffff" stroke="#ff5252" strokeWidth="1.2" />
                  <text x="130" y="189" fill="#ff5252" fontSize="12" fontWeight="bold" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic">
                    Hello!
                  </text>
                </motion.g>
              </>
            ) : (
              <>
                <rect x="90" y="160" width="80" height="50" rx="4" fill="#ffffff" stroke="#ff5252" strokeWidth="1" />
                <text x="130" y="189" fill="#ff5252" fontSize="12" fontWeight="bold" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic">
                  Hello!
                </text>
                <path d="M 85 175 L 130 210 L 175 175 Z" fill="#a8dadc" />
              </>
            )}
            <path d="M 85 235 L 130 200 L 175 235 Z" fill="#d2d6dc" />
            <circle cx="92" cy="205" r="9" fill="#2d3139" />
            <circle cx="168" cy="205" r="9" fill="#2d3139" />
          </motion.g>
        </motion.svg>
      </motion.div>

      <motion.p
        className="mt-5 text-gray-800 font-serif italic text-xl sm:text-2xl tracking-wide select-none relative z-10"
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        Connect with me today!
      </motion.p>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────
   MAIN CONNECT COMPONENT
   ───────────────────────────────────────────────────────────────── */
export default function Connect({ personalInfo }) {
  const [formState, setFormState] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formState.name || !formState.email || !formState.message) {
      setStatus('error');
      setErrorMessage('Please fill out all fields.');
      return;
    }

    try {
      setStatus('loading');
      await new Promise((resolve) => setTimeout(resolve, 1200));
      setStatus('success');
      setFormState({ name: '', email: '', message: '' });
    } catch {
      setStatus('error');
      setErrorMessage('Something went wrong. Please try again later.');
    }
  };

  const inputClass =
    'px-4 py-3 rounded-xl text-sm text-white placeholder-gray-500 bg-white/[0.04] border border-white/[0.09] transition-all duration-200 w-full focus:outline-none focus:border-brand-red/70 focus:bg-white/[0.07] focus:ring-2 focus:ring-brand-red/20';

  return (
    <section
      id="connect"
      className="w-full h-full overflow-y-auto flex flex-col justify-between font-sans relative select-none"
      style={{ background: 'linear-gradient(135deg, #fbf6ef 0%, #f4eadf 100%)' }}
    >
      {/* Ambient background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div
          className="animate-float-slow absolute -top-28 -left-28 w-96 h-96 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(255,122,0,0.09) 0%, transparent 70%)' }}
        />
        <div
          className="animate-float absolute top-[38%] -right-24 w-[440px] h-[440px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(255,82,82,0.08) 0%, transparent 70%)' }}
        />
        <div className="absolute inset-0 bg-subtle-grid" />
      </div>

      {/* Main Content */}
      <div className="flex-1 max-w-6xl w-full mx-auto px-6 md:px-12 flex flex-col md:flex-row items-center justify-center gap-8 md:gap-14 z-10 py-14 pb-8">
        <div className="w-full md:w-1/2 flex items-center justify-center">
          <InteractiveKitty />
        </div>

        <div className="w-full md:w-1/2 max-w-[460px]">
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <TiltCard3D
              maxRotate={5}
              liftZ={10}
              glareVariant="dark"
              className="glass-dark-elevated p-7 sm:p-9 relative overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="absolute top-0 right-0 w-36 h-36 rounded-full pointer-events-none"
                style={{ background: 'radial-gradient(circle, rgba(255,82,82,0.22), transparent 70%)' }}
              />

              <div className="relative z-10">
                <h2 className="text-3xl font-black text-white tracking-tight">
                  Let's <span className="text-brand-gradient">talk</span>
                </h2>
                <p className="text-gray-400 text-xs mt-2.5 leading-relaxed">
                  To request a quote or want to meet up for coffee, contact me directly or fill out the form and I will get back to you soon.
                </p>

                <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="name" className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      Your Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formState.name}
                      onChange={handleChange}
                      placeholder="e.g. Aditya Yadav"
                      disabled={status === 'loading' || status === 'success'}
                      className={inputClass}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="email" className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      Your Email
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formState.email}
                      onChange={handleChange}
                      placeholder="e.g. aditya@example.com"
                      disabled={status === 'loading' || status === 'success'}
                      className={inputClass}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="message" className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      Your Message
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      value={formState.message}
                      onChange={handleChange}
                      rows="3"
                      placeholder="Type your message here..."
                      disabled={status === 'loading' || status === 'success'}
                      className={`${inputClass} resize-none`}
                    />
                  </div>

                  <div className="mt-2 flex flex-col gap-3">
                    <MagneticButton
                      type="submit"
                      strength={0.14}
                      disabled={status === 'loading' || status === 'success'}
                      className="btn-shimmer w-full py-3.5 rounded-xl text-xs font-extrabold uppercase tracking-widest text-white flex items-center justify-center gap-2 cursor-pointer border-0 shadow-lg"
                      style={{
                        background: 'linear-gradient(135deg, #d96b43 0%, #c85a32 52%, #a84624 100%)',
                        boxShadow: '0 10px 26px rgba(200,90,50,0.34)',
                      }}
                    >
                      {status === 'loading' ? (
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>
                          <span>Send Message</span>
                          <Send className="w-3.5 h-3.5" />
                        </>
                      )}
                    </MagneticButton>

                    <AnimatePresence>
                      {status === 'success' && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          className="flex items-center gap-2 text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-4 py-3 rounded-xl text-xs font-medium"
                        >
                          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                          <span>Message sent successfully! I'll get back to you soon.</span>
                        </motion.div>
                      )}

                      {status === 'error' && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          className="flex items-center gap-2 text-rose-400 bg-rose-500/10 border border-rose-500/20 px-4 py-3 rounded-xl text-xs font-medium"
                        >
                          <AlertCircle className="w-4 h-4 flex-shrink-0" />
                          <span>{errorMessage}</span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </form>
              </div>
            </TiltCard3D>
          </motion.div>
        </div>
      </div>

      {/* Footer */}
      {personalInfo && (
        <footer className="glass-light py-6 px-6 md:px-12 pb-24 sm:pb-20 w-full flex justify-center items-center border-t border-brand-red/10 z-10 rounded-none border-x-0 border-b-0">
          <div className="max-w-6xl w-full flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-5 h-5 bg-brand-red rounded-full flex items-center justify-center">
                <div className="w-2.5 h-2.5 bg-white rounded-tr-full" />
              </div>
              <span className="font-serif italic text-lg text-gray-900">{personalInfo.name}</span>
            </div>

            <div className="flex gap-6 text-[10px] font-bold tracking-widest uppercase text-gray-500">
              <p>© 2026 {personalInfo.name}</p>
              <a href={`mailto:${personalInfo.email}`} className="hover:text-brand-red transition-colors">
                Email
              </a>
              <a href={personalInfo.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-brand-red transition-colors">
                LinkedIn
              </a>
            </div>
          </div>
        </footer>
      )}
    </section>
  );
}
