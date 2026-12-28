import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles } from 'lucide-react';

/* ─────────────────────────────────────────────────────────────────
   ARCANE 3D TILT CARD
   ───────────────────────────────────────────────────────────────── */
export function ArcaneTiltCard({ children, className = '', style = {}, maxRotate = 7, glowColor = 'rgba(212, 175, 55, 0.38)' }) {
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;
    setRotate({
      x: -(relY - 0.5) * 2 * maxRotate,
      y: (relX - 0.5) * 2 * maxRotate,
    });
    setGlare({ x: relX * 100, y: relY * 100, opacity: 1 });
  };

  const handleMouseLeave = () => {
    setRotate({ x: 0, y: 0 });
    setGlare((g) => ({ ...g, opacity: 0 }));
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative group ${className}`}
      style={{
        transform: `perspective(1100px) rotateX(${rotate.x}deg) rotateY(${rotate.y}deg)`,
        transition: 'transform 0.18s cubic-bezier(0.22, 1, 0.36, 1)',
        transformStyle: 'preserve-3d',
        ...style,
      }}
    >
      {/* Specular magical rim glow */}
      <div
        className="pointer-events-none absolute -inset-[1px] rounded-[inherit] transition-opacity duration-300"
        style={{
          opacity: glare.opacity,
          background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, ${glowColor}, transparent 58%)`,
        }}
      />
      {children}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────
   MAGNETIC BUTTON
   ───────────────────────────────────────────────────────────────── */
export function MagneticButton({
  children,
  onClick,
  href,
  target,
  rel,
  className = '',
  variant = 'gold',
  type = 'button',
  disabled = false,
}) {
  const btnRef = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (!btnRef.current || disabled) return;
    const rect = btnRef.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
    setOffset({ x: dx, y: dy });
  };

  const handleMouseLeave = () => setOffset({ x: 0, y: 0 });

  const baseStyles =
    variant === 'gold'
      ? 'bg-gradient-to-r from-[#d4af37] via-[#f7d774] to-[#c9972c] text-[#0b0e17] font-bold shadow-[0_0_25px_rgba(212,175,55,0.35)] hover:shadow-[0_0_38px_rgba(247,215,116,0.55)]'
      : 'bg-[#0d1326]/75 text-[#f5efe6] border border-[#d4af37]/40 hover:border-[#f7d774]/80 hover:bg-[#141c36]/85 shadow-[0_10px_30px_rgba(0,0,0,0.4)]';

  const sharedProps = {
    ref: btnRef,
    onMouseMove: handleMouseMove,
    onMouseLeave: handleMouseLeave,
    style: {
      transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
      transition: 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s ease',
    },
    className: `relative inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-full text-xs sm:text-sm tracking-[0.14em] uppercase overflow-hidden cursor-pointer select-none ${baseStyles} ${className}`,
  };

  const inner = (
    <>
      <span className="absolute inset-0 animate-shimmer-gold pointer-events-none" />
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </>
  );

  if (href) {
    return (
      <a href={href} target={target} rel={rel} onClick={onClick} {...sharedProps}>
        {inner}
      </a>
    );
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled} {...sharedProps}>
      {inner}
    </button>
  );
}

/* ─────────────────────────────────────────────────────────────────
   LUMOS CURSOR AURA (Desktop only, non-intrusive)
   ───────────────────────────────────────────────────────────────── */
export function WandCursorGlow() {
  const [pos, setPos] = useState({ x: -200, y: -200 });
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches || window.innerWidth < 768) return;

    const onMove = (e) => {
      setPos({ x: e.clientX, y: e.clientY });
      if (!visible) setVisible(true);
    };
    const onLeave = () => setVisible(false);

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-40 hidden md:block"
      aria-hidden="true"
    >
      <div
        className="absolute w-72 h-72 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          left: pos.x,
          top: pos.y,
          background:
            'radial-gradient(circle, rgba(255, 198, 92, 0.11) 0%, rgba(212, 175, 55, 0.04) 40%, transparent 72%)',
          filter: 'blur(8px)',
        }}
      />
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────
   SHORT ELEGANT LOADING SEQUENCE
   ───────────────────────────────────────────────────────────────── */
export function HogwartsLoader({ onComplete }) {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShow(false);
      onComplete?.();
    }, 1050);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#05070e] select-none"
        >
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="relative flex flex-col items-center"
          >
            <div className="relative w-20 h-20 flex items-center justify-center mb-5">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0 rounded-full border border-[#d4af37]/40 border-t-[#f7d774]"
              />
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-2 rounded-full border border-dashed border-[#ffb347]/35"
              />
              <Sparkles className="w-7 h-7 text-[#f7d774] animate-pulse" />
            </div>
            <p className="font-cinzel text-xs sm:text-sm tracking-[0.42em] uppercase text-[#d4af37]">
              Lumos Maxima
            </p>
            <p className="mt-2 text-[11px] tracking-[0.2em] uppercase text-[#b8ad99]/70">
              Entering the Wizarding Portfolio
            </p>
            <button
              type="button"
              onClick={() => {
                setShow(false);
                onComplete?.();
              }}
              className="mt-6 text-[10px] tracking-[0.25em] uppercase text-[#b8ad99]/60 hover:text-[#f7d774] transition-colors cursor-pointer"
            >
              Skip
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
