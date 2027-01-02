import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';

const SECTION_HASHES = [
  '#hero',
  '#coding-stats',
  '#projects',
  '#skills',
  '#education',
  '#certifications',
  '#connect',
];

const SECTION_LABELS = [
  'Intro',
  'Stats',
  'Projects',
  'Skills',
  'Education',
  'Certifications',
  'Connect',
];

const TRANSITION_MS = 850;
const LOCK_RELEASE_MS = 900;
const WHEEL_THRESHOLD = 28;
const TOUCH_THRESHOLD = 48;

// Check if an element or ancestor can still scroll in the given vertical direction
function getScrollableParent(el) {
  let node = el;
  while (node && node !== document.body) {
    if (node.scrollHeight > node.clientHeight + 2) {
      const overflowY = window.getComputedStyle(node).overflowY;
      if (overflowY === 'auto' || overflowY === 'scroll') {
        return node;
      }
    }
    node = node.parentElement;
  }
  return null;
}

export default function FullPageScroll({ children, onSectionChange }) {
  const slides = React.Children.toArray(children);
  const total = slides.length;

  const [current, setCurrent] = useState(0);
  const [animating, setAnimating] = useState(false);

  // Refs prevent listener teardown/re-attachment on every slide transition
  const currentRef = useRef(0);
  const animatingRef = useRef(false);
  const unlockTimerRef = useRef(null);
  const wheelAccumRef = useRef(0);
  const wheelResetRef = useRef(null);
  const wheelCooldownUntilRef = useRef(0);
  const touchStartYRef = useRef(null);
  const touchScrollableRef = useRef(null);
  const reducedMotionRef = useRef(false);

  // Build hash-to-index map once per slide count
  const idToIndex = useMemo(() => {
    const map = {};
    SECTION_HASHES.forEach((hash, idx) => {
      if (idx < total) map[hash] = idx;
    });
    slides.forEach((slide, i) => {
      if (slide?.props?.id) {
        map[`#${slide.props.id}`] = i;
      }
    });
    return map;
  }, [slides, total]);

  const indexToHash = useMemo(() => {
    return slides.map((slide, i) => {
      if (slide?.props?.id) return `#${slide.props.id}`;
      return SECTION_HASHES[i] || `#section-${i + 1}`;
    });
  }, [slides]);

  // ── Core navigation (stable callback — never changes during scroll!) ──
  const goTo = useCallback(
    (next, { updateHash = true, instant = false } = {}) => {
      const target = Math.max(0, Math.min(total - 1, next));
      if (target === currentRef.current) return;
      if (!instant && animatingRef.current) return;

      const reduced = reducedMotionRef.current || instant;
      currentRef.current = target;
      setCurrent(target);

      // Broadcast active section to Hero 3D / Navbar / Connect kitty
      const hash = indexToHash[target];
      window.dispatchEvent(
        new CustomEvent('portfolio:sectionchange', {
          detail: { index: target, hash },
        })
      );
      onSectionChange?.(target, hash);

      if (updateHash && hash && window.location.hash !== hash) {
        window.history.replaceState(null, '', hash);
      }

      if (reduced) {
        animatingRef.current = false;
        setAnimating(false);
        return;
      }

      animatingRef.current = true;
      setAnimating(true);

      if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current);
      unlockTimerRef.current = setTimeout(() => {
        animatingRef.current = false;
        setAnimating(false);
        unlockTimerRef.current = null;
      }, LOCK_RELEASE_MS);
    },
    [total, indexToHash, onSectionChange]
  );

  // Track prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;
    const onChange = (e) => {
      reducedMotionRef.current = e.matches;
    };
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current);
      if (wheelResetRef.current) clearTimeout(wheelResetRef.current);
    };
  }, []);

  // ── Hash synchronization (mount + hashchange + anchor clicks) ──
  useEffect(() => {
    const applyHash = (hash, instant = false) => {
      if (hash && idToIndex[hash] !== undefined) {
        goTo(idToIndex[hash], { updateHash: false, instant });
      }
    };

    if (window.location.hash) {
      applyHash(window.location.hash, true);
    } else {
      window.dispatchEvent(
        new CustomEvent('portfolio:sectionchange', {
          detail: { index: 0, hash: indexToHash[0] },
        })
      );
    }

    const onHashChange = () => applyHash(window.location.hash, false);
    const onAnchorClick = (e) => {
      const anchor = e.target.closest?.('a[href^="#"]');
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (href && idToIndex[href] !== undefined) {
        e.preventDefault();
        goTo(idToIndex[href], { updateHash: true });
      }
    };

    window.addEventListener('hashchange', onHashChange);
    document.addEventListener('click', onAnchorClick);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      document.removeEventListener('click', onAnchorClick);
    };
  }, [idToIndex, indexToHash, goTo]);

  // ── Wheel handler (accumulates small trackpad deltas, prevents multi-skip!) ──
  useEffect(() => {
    const onWheel = (e) => {
      if (e.ctrlKey || e.metaKey) return; // Allow browser pinch-zoom

      const now = performance.now();
      const scrollable = getScrollableParent(e.target);

      if (scrollable) {
        const atTop = scrollable.scrollTop <= 1;
        const atBottom =
          scrollable.scrollTop + scrollable.clientHeight >= scrollable.scrollHeight - 2;

        if (e.deltaY > 0 && !atBottom) return;
        if (e.deltaY < 0 && !atTop) return;
      }

      e.preventDefault();

      // Prevent inertial trackpad tail from firing a second slide transition
      if (animatingRef.current || now < wheelCooldownUntilRef.current) {
        return;
      }

      // Normalize deltaMode (lines vs pixels)
      const delta = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
      wheelAccumRef.current += delta;

      if (wheelResetRef.current) clearTimeout(wheelResetRef.current);
      wheelResetRef.current = setTimeout(() => {
        wheelAccumRef.current = 0;
      }, 140);

      if (Math.abs(wheelAccumRef.current) >= WHEEL_THRESHOLD) {
        const dir = wheelAccumRef.current > 0 ? 1 : -1;
        wheelAccumRef.current = 0;
        wheelCooldownUntilRef.current = now + LOCK_RELEASE_MS + 120;
        goTo(currentRef.current + dir);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      window.removeEventListener('wheel', onWheel);
      if (wheelResetRef.current) clearTimeout(wheelResetRef.current);
    };
  }, [goTo]);

  // ── Touch handler (smart inner-scroll boundary detection) ──
  useEffect(() => {
    const onTouchStart = (e) => {
      if (e.touches.length !== 1) return;
      touchStartYRef.current = e.touches[0].clientY;
      touchScrollableRef.current = getScrollableParent(e.target);
    };

    const onTouchEnd = (e) => {
      if (touchStartYRef.current === null) return;
      if (animatingRef.current) {
        touchStartYRef.current = null;
        touchScrollableRef.current = null;
        return;
      }

      const diff = touchStartYRef.current - e.changedTouches[0].clientY;
      const scrollable = touchScrollableRef.current;

      if (Math.abs(diff) > TOUCH_THRESHOLD) {
        if (scrollable) {
          const atTop = scrollable.scrollTop <= 2;
          const atBottom =
            scrollable.scrollTop + scrollable.clientHeight >= scrollable.scrollHeight - 2;
          if (diff > 0 && atBottom) goTo(currentRef.current + 1);
          else if (diff < 0 && atTop) goTo(currentRef.current - 1);
        } else {
          goTo(currentRef.current + (diff > 0 ? 1 : -1));
        }
      }

      touchStartYRef.current = null;
      touchScrollableRef.current = null;
    };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [goTo]);

  // ── Keyboard navigation (skips inputs/textareas so typing works normally!) ──
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) {
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        goTo(currentRef.current + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        goTo(currentRef.current - 1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        goTo(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goTo(total - 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goTo, total]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        overflow: 'hidden',
        perspective: '1300px',
        background: '#fbf6ef',
      }}
    >
      {/* ── Slides ── */}
      {slides.map((slide, i) => {
        const offset = i - current;
        const isCurrent = offset === 0;
        const isAdjacent = Math.abs(offset) === 1;
        const shouldRenderVisible = isCurrent || isAdjacent;

        let translateY = '100%';
        let translateZ = '0px';
        let rotateX = '0deg';
        let opacity = 1;
        let zIndex = 5;

        if (isCurrent) {
          translateY = '0%';
          translateZ = '0px';
          rotateX = '0deg';
          opacity = 1;
          zIndex = 10;
        } else if (offset < 0) {
          translateY = '-8%';
          translateZ = '-240px';
          rotateX = '-6deg';
          opacity = 0;
          zIndex = 4;
        }

        return (
          <div
            key={i}
            aria-hidden={!isCurrent}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              transformOrigin: 'center bottom',
              transform: `translate3d(0, ${translateY}, ${translateZ}) rotateX(${rotateX})`,
              opacity,
              zIndex: shouldRenderVisible ? zIndex : -1,
              pointerEvents: isCurrent ? 'auto' : 'none',
              visibility: shouldRenderVisible || animating ? 'visible' : 'hidden',
              transition: animating
                ? `transform ${TRANSITION_MS}ms cubic-bezier(0.76, 0, 0.24, 1), opacity ${TRANSITION_MS}ms cubic-bezier(0.76, 0, 0.24, 1)`
                : 'none',
              willChange: animating && shouldRenderVisible ? 'transform, opacity' : 'auto',
              backfaceVisibility: 'hidden',
            }}
          >
            {slide}
          </div>
        );
      })}

      {/* ── Navigation Dots (Glass pill rail, right side) ── */}
      <nav
        aria-label="Section navigation"
        className="glass-light hidden sm:flex flex-col items-center gap-2.5 py-3 px-2 rounded-full"
        style={{
          position: 'fixed',
          right: '1.25rem',
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 100,
        }}
      >
        {slides.map((_, i) => {
          const isActive = i === current;
          const label = SECTION_LABELS[i] || `Section ${i + 1}`;
          return (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              title={label}
              aria-label={`Go to ${label}`}
              aria-current={isActive ? 'true' : undefined}
              className="group relative flex items-center justify-center p-0 border-0 cursor-pointer outline-none"
              style={{
                width: isActive ? '10px' : '7px',
                height: isActive ? '10px' : '7px',
                borderRadius: '999px',
                background: isActive ? '#C4704D' : 'rgba(186, 160, 134, 0.58)',
                boxShadow: isActive ? '0 0 0 3px rgba(196, 112, 77, 0.16)' : 'none',
                transition: 'all 0.34s cubic-bezier(0.34, 1.56, 0.64, 1)',
              }}
            >
              <span className="pointer-events-none absolute right-5 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-700 opacity-0 translate-x-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 glass-light">
                {label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* ── Slide counter (bottom-right) ── */}
      <div
        className="glass-light hidden sm:flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold tracking-[0.18em] text-gray-600 pointer-events-none select-none"
        style={{
          position: 'fixed',
          bottom: '1.75rem',
          right: '1.5rem',
          zIndex: 100,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        <span className="text-brand-red">{String(current + 1).padStart(2, '0')}</span>
        <span className="text-gray-300">/</span>
        <span>{String(total).padStart(2, '0')}</span>
      </div>
    </div>
  );
}
