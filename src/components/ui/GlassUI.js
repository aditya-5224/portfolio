import React, { useRef, useEffect } from 'react';

/* ─────────────────────────────────────────────────────────────────
   REUSABLE GLASS + 3D TILT PRIMITIVES (Zero-React-Re-Render!)
   Uses CSS custom properties updated via requestAnimationFrame so
   pointer tracking runs at 60–120fps with zero React state churn.
   ───────────────────────────────────────────────────────────────── */

function usePrefersReducedMotion() {
  const ref = useRef(false);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    ref.current = mq.matches;
    const onChange = (e) => {
      ref.current = e.matches;
    };
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);
  return ref;
}

export function TiltCard3D({
  children,
  className = '',
  style,
  maxRotate = 7,
  liftZ = 12,
  glareVariant = 'light', // 'light' | 'dark' | 'none'
  onClick,
  as: Tag = 'div',
}) {
  const cardRef = useRef(null);
  const rafRef = useRef(0);
  const targetRef = useRef({ rx: 0, ry: 0, tz: 0, gx: 50, gy: 50, glare: 0 });
  const reducedMotionRef = usePrefersReducedMotion();

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const flush = () => {
    rafRef.current = 0;
    const el = cardRef.current;
    if (!el) return;
    const t = targetRef.current;
    el.style.setProperty('--rx', `${t.rx.toFixed(2)}deg`);
    el.style.setProperty('--ry', `${t.ry.toFixed(2)}deg`);
    el.style.setProperty('--tz', `${t.tz.toFixed(1)}px`);
    el.style.setProperty('--gx', `${t.gx.toFixed(1)}%`);
    el.style.setProperty('--gy', `${t.gy.toFixed(1)}%`);
    el.style.setProperty('--glare-opacity', `${t.glare}`);
  };

  const scheduleFlush = () => {
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(flush);
    }
  };

  const handlePointerEnter = (e) => {
    if (e.pointerType === 'touch' || reducedMotionRef.current) return;
    cardRef.current?.classList.add('is-tilting');
  };

  const handlePointerMove = (e) => {
    if (e.pointerType === 'touch' || reducedMotionRef.current) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    const py = Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1);

    targetRef.current.rx = -(py - 0.5) * 2 * maxRotate;
    targetRef.current.ry = (px - 0.5) * 2 * maxRotate;
    targetRef.current.tz = liftZ;
    targetRef.current.gx = px * 100;
    targetRef.current.gy = py * 100;
    targetRef.current.glare = 1;
    scheduleFlush();
  };

  const handlePointerLeave = () => {
    cardRef.current?.classList.remove('is-tilting');
    targetRef.current.rx = 0;
    targetRef.current.ry = 0;
    targetRef.current.tz = 0;
    targetRef.current.glare = 0;
    scheduleFlush();
  };

  return (
    <Tag
      ref={cardRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={onClick}
      className={`tilt-3d relative ${className}`}
      style={style}
    >
      {glareVariant !== 'none' && (
        <div
          aria-hidden="true"
          className={glareVariant === 'dark' ? 'tilt-3d-glare-dark' : 'tilt-3d-glare'}
        />
      )}
      {children}
    </Tag>
  );
}

/* ─────────────────────────────────────────────────────────────────
   GLASS SURFACE COMPONENT (3 Consistent Design System Tiers)
   ───────────────────────────────────────────────────────────────── */
const GLASS_TIERS = {
  light: 'glass-light',
  medium: 'glass-medium',
  elevated: 'glass-elevated',
  'dark-elevated': 'glass-dark-elevated',
};

export function GlassSurface({
  tier = 'medium',
  specular = false,
  className = '',
  children,
  ...rest
}) {
  const tierClass = GLASS_TIERS[tier] || GLASS_TIERS.medium;
  return (
    <div
      className={`${tierClass} ${specular ? 'glass-specular' : ''} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────
   MAGNETIC BUTTON (Zero-Re-Render Pointer Tracking)
   ───────────────────────────────────────────────────────────────── */
export function MagneticButton({
  children,
  onClick,
  href,
  target,
  rel,
  className = '',
  style,
  strength = 0.22,
  type = 'button',
  disabled = false,
  ...rest
}) {
  const btnRef = useRef(null);
  const rafRef = useRef(0);
  const posRef = useRef({ x: 0, y: 0 });
  const reducedMotionRef = usePrefersReducedMotion();

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const applyTransform = () => {
    rafRef.current = 0;
    const el = btnRef.current;
    if (!el) return;
    el.style.transform = `translate3d(${posRef.current.x.toFixed(1)}px, ${posRef.current.y.toFixed(1)}px, 0)`;
  };

  const handlePointerMove = (e) => {
    if (disabled || e.pointerType === 'touch' || reducedMotionRef.current) return;
    const el = btnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    posRef.current.x = (e.clientX - (rect.left + rect.width / 2)) * strength;
    posRef.current.y = (e.clientY - (rect.top + rect.height / 2)) * strength;
    if (!rafRef.current) rafRef.current = requestAnimationFrame(applyTransform);
  };

  const handlePointerLeave = () => {
    posRef.current.x = 0;
    posRef.current.y = 0;
    if (!rafRef.current) rafRef.current = requestAnimationFrame(applyTransform);
  };

  const commonProps = {
    ref: btnRef,
    onPointerMove: handlePointerMove,
    onPointerLeave: handlePointerLeave,
    className: `transition-[transform,box-shadow,background-color] duration-200 ease-out will-change-transform ${className}`,
    style,
    ...rest,
  };

  if (href) {
    return (
      <a href={href} target={target} rel={rel} onClick={onClick} {...commonProps}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled} {...commonProps}>
      {children}
    </button>
  );
}

/* ─────────────────────────────────────────────────────────────────
   ANIMATED COUNTER (rAF-driven, smooth ease-out, zero overhead)
   ───────────────────────────────────────────────────────────────── */
export function AnimatedNumber({ value, duration = 1100, className = '' }) {
  const spanRef = useRef(null);
  const numericValue = typeof value === 'number' ? value : Number(String(value).replace(/[^0-9.-]/g, ''));
  const isValidNumber = Number.isFinite(numericValue) && String(value).trim() !== '' && !Number.isNaN(numericValue);

  useEffect(() => {
    const el = spanRef.current;
    if (!el || !isValidNumber) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      el.textContent = String(value);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();
    const isFloat = String(numericValue).includes('.');
    const decimals = isFloat ? (String(numericValue).split('.')[1]?.length || 1) : 0;

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = numericValue * eased;
      el.textContent = isFloat
        ? current.toFixed(decimals)
        : Math.round(current).toLocaleString();
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        el.textContent = String(value);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [value, numericValue, isValidNumber, duration]);

  return (
    <span ref={spanRef} className={className}>
      {value}
    </span>
  );
}
