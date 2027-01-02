import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  animate,
} from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Download,
  Github,
  Mail,
  Mouse,
} from 'lucide-react';
import { PROJECTS, ProjectItem } from '../data/projects';
import { ProjectPreviewUI } from './gallery/ProjectPreviewUI';
import { TerracottaSucculentSVG, CeramicBudVaseSVG } from './gallery/BotanicalAccents';
import { ProjectCaseStudyModal } from './gallery/ProjectCaseStudyModal';

interface PersonalInfo {
  name?: string;
  email?: string;
  resume?: string;
}

interface ProjectsProps {
  personalInfo?: PersonalInfo;
}

const RAIL_SPRING = {
  type: 'spring' as const,
  stiffness: 195,
  damping: 26,
  mass: 0.92,
};

const NAV_ITEMS = [
  { label: 'Projects', href: '#projects', active: true },
  { label: 'Stats', href: '#coding-stats', active: false },
  { label: 'Skills', href: '#skills', active: false },
  { label: 'Education', href: '#education', active: false },
];

const VISIBLE_OFFSETS = [-2, -1, 0, 1, 2];
const SIDE_SCALE = 0.76;

const wrapIndex = (idx: number, len: number) => ((idx % len) + len) % len;

interface HangingFrameProps {
  project: ProjectItem;
  offset: number;
  swingSignal: { dir: number; tick: number };
  centerCardW: number;
  targetX: number;
  targetY: number;
  targetScale: number;
  targetRotateY: number;
  targetOpacity: number;
  previewHeight: number;
  isCompact: boolean;
  isTightHeight: boolean;
  rodHeight: number;
  reducedMotion: boolean;
  mouseTiltX: ReturnType<typeof useSpring>;
  mouseTiltY: ReturnType<typeof useSpring>;
  sheenX: ReturnType<typeof useTransform<number, string>>;
  onShift: (delta: number) => void;
  onOpenCaseStudy: (project: ProjectItem) => void;
}

const HangingFrame = React.memo(function HangingFrame({
  project,
  offset,
  swingSignal,
  centerCardW,
  targetX,
  targetY,
  targetScale,
  targetRotateY,
  targetOpacity,
  previewHeight,
  isCompact,
  isTightHeight,
  rodHeight,
  reducedMotion,
  mouseTiltX,
  mouseTiltY,
  sheenX,
  onShift,
  onOpenCaseStudy,
}: HangingFrameProps) {
  const isCenter = offset === 0;
  const isLeft = offset === -1;
  const isRight = offset === 1;
  const isSide = isLeft || isRight;
  const isOffTrack = Math.abs(offset) >= 2;

  // Persistent pendulum angle — NEVER remounts the frame subtree!
  const swingZ = useMotionValue(0);
  const lastTickRef = useRef(swingSignal.tick);

  useEffect(() => {
    if (swingSignal.tick === lastTickRef.current) return;
    lastTickRef.current = swingSignal.tick;
    if (reducedMotion || isOffTrack) {
      swingZ.set(0);
      return;
    }
    const impulse = isCenter ? 1.9 : 1.35;
    const controls = animate(
      swingZ,
      [
        swingZ.get(),
        -swingSignal.dir * impulse,
        swingSignal.dir * impulse * 0.38,
        -swingSignal.dir * impulse * 0.12,
        0,
      ],
      {
        duration: 1.05,
        times: [0, 0.24, 0.56, 0.8, 1],
        ease: [0.22, 1, 0.36, 1],
      }
    );
    return () => controls.stop();
  }, [swingSignal, reducedMotion, isOffTrack, isCenter, swingZ]);

  return (
    <motion.div
      initial={{
        x: targetX,
        opacity: 0,
      }}
      animate={{
        x: targetX,
        opacity: targetOpacity,
      }}
      exit={{
        x: offset < 0 ? targetX - 180 : targetX + 180,
        opacity: 0,
        transition: { duration: reducedMotion ? 0.14 : 0.32, ease: [0.4, 0, 1, 1] },
      }}
      transition={
        reducedMotion
          ? { duration: 0.18, ease: 'easeOut' }
          : {
              x: RAIL_SPRING,
              opacity: { duration: 0.34, ease: [0.22, 1, 0.36, 1] },
            }
      }
      style={{
        position: 'absolute',
        top: 0,
        left: '50%',
        marginLeft: -(centerCardW / 2),
        width: `${centerCardW}px`,
        zIndex: isCenter ? 25 : isSide ? 10 : 1,
        pointerEvents: isOffTrack ? 'none' : 'auto',
        willChange: 'transform, opacity',
      }}
    >
      {/* Physical hanging assembly: collar ring + brass rod + beveled oak frame */}
      <motion.div
        style={{
          rotateZ: reducedMotion ? 0 : swingZ,
          transformOrigin: '50% 4px',
        }}
        className="relative flex flex-col items-center w-full"
      >
        {/* Sliding brushed-brass collar ring gripping the horizontal gallery rail */}
        <div
          aria-hidden="true"
          className="relative z-30"
          style={{
            width: '18px',
            height: '15px',
            marginTop: '-3px',
            borderRadius: '3px',
            background:
              'linear-gradient(90deg, #6E4F22 0%, #DFC082 32%, #F7E5BA 52%, #B58C4A 78%, #65471D 100%)',
            boxShadow: '0 3px 6px rgba(34, 20, 8, 0.45)',
          }}
        >
          <div
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[2px]"
            style={{ background: 'rgba(84, 54, 18, 0.56)' }}
          />
          <div
            className="absolute left-1/2 bottom-[2px] -translate-x-1/2 w-[5px] h-[3px] rounded-full"
            style={{ background: 'rgba(255, 245, 214, 0.65)' }}
          />
        </div>

        {/* Slim vertical brushed-brass suspension rod connecting collar to top of oak frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[10px] left-1/2 -translate-x-1/2 z-10"
          style={{
            width: '3px',
            height: `${rodHeight}px`,
            background:
              'linear-gradient(90deg, #745222 0%, #F2DAA2 45%, #8A6530 100%)',
            boxShadow: '2px 2px 7px rgba(34, 20, 8, 0.36)',
          }}
        />

        {/* Dynamic soft cast shadow directly behind the frame onto the fluted wood slats */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute left-[6%] right-[6%] rounded-[6px]"
          animate={{
            y: targetY + (isCenter ? 22 : 12),
            scale: targetScale * (isCenter ? 1.04 : 0.94),
            opacity: isCenter ? 0.44 : isSide ? 0.28 : 0,
          }}
          transition={reducedMotion ? { duration: 0.16 } : RAIL_SPRING}
          style={{
            top: 0,
            bottom: isCenter ? '-10px' : '12px',
            background: 'radial-gradient(ellipse at 50% 45%, rgba(32,18,6,0.68) 0%, rgba(32,18,6,0.22) 60%, transparent 100%)',
            filter: isCenter ? 'blur(16px)' : 'blur(10px)',
            transformOrigin: 'top center',
            zIndex: 0,
          }}
        />

        {/* Isolated 3D perspective tilt wrapper (prevents Z-plane slicing across wall overlays!) */}
        <div
          style={{
            width: '100%',
            perspective: '1150px',
            perspectiveOrigin: '50% 32%',
          }}
        >
        <motion.div
          style={{
            width: '100%',
            transformOrigin: 'top center',
            rotateX: isCenter && !reducedMotion ? mouseTiltX : 0,
            rotateY: isCenter && !reducedMotion ? mouseTiltY : 0,
          }}
        >
          {/* Real beveled milled Honey-Oak Wood Frame (outer shell) */}
          <motion.article
            animate={{
              y: targetY,
              scale: targetScale,
              rotateY: reducedMotion ? 0 : targetRotateY,
              filter: isCenter ? 'brightness(1)' : 'brightness(0.94)',
            }}
            whileHover={
              isSide && !reducedMotion
                ? {
                    scale: targetScale * 1.035,
                    filter: 'brightness(1)',
                  }
                : undefined
            }
            transition={reducedMotion ? { duration: 0.16 } : RAIL_SPRING}
            onClick={() => {
              if (isLeft) onShift(-1);
              else if (isRight) onShift(1);
            }}
            role={isSide ? 'button' : undefined}
            tabIndex={isSide ? 0 : undefined}
            onKeyDown={(e) => {
              if (isSide && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                onShift(isLeft ? -1 : 1);
              }
            }}
            aria-label={
              isSide
                ? `Spotlight ${project.title}`
                : `${project.title} — featured project`
            }
            className={`relative z-20 w-full box-border rounded-[5px] ${
              isSide ? 'cursor-pointer' : ''
            }`}
            style={{
              transformOrigin: 'top center',
              padding: isCompact || isTightHeight ? '6px' : '8px',
              background:
                'linear-gradient(145deg, #E2C59E 0%, #CFA97B 42%, #BC9365 78%, #A97E50 100%)',
              boxShadow: isCenter
                ? '0 28px 50px -12px rgba(32, 18, 6, 0.44), 0 8px 18px rgba(45, 33, 26, 0.18), inset 0 1px 0 rgba(255,244,225,0.65), inset 0 -1px 0 rgba(92,62,32,0.4)'
                : '0 14px 28px -10px rgba(32, 18, 6, 0.36), inset 0 1px 0 rgba(255,244,225,0.45), inset 0 -1px 0 rgba(92,62,32,0.34)',
            }}
          >
            {/* Tiny machined brass hanger clasp atop the oak frame */}
            <div
              aria-hidden="true"
              className="absolute -top-[6px] left-1/2 -translate-x-1/2 z-30"
              style={{
                width: '16px',
                height: '7px',
                borderRadius: '2px',
                background: 'linear-gradient(90deg, #745222 0%, #F0D69A 50%, #745222 100%)',
                boxShadow: '0 2px 4px rgba(34,20,8,0.35)',
              }}
            />

            {/* Inner beveled matte-ivory mat board */}
            <div
              className={`relative overflow-hidden rounded-[2px] flex flex-col ${
                isCenter
                  ? isTightHeight
                    ? 'items-center text-center px-3 pt-2 pb-2.5'
                    : 'items-center text-center px-3.5 sm:px-4 pt-2.5 pb-3'
                  : 'items-start text-left px-4 sm:px-5 py-4 sm:py-5'
              }`}
              style={{
                background: 'linear-gradient(180deg, #FAF5EC 0%, #F6EFE4 100%)',
                boxShadow:
                  'inset 0 2px 8px rgba(126, 94, 58, 0.16), inset 0 0 0 1px rgba(164, 130, 92, 0.2)',
              }}
            >
              {/* Soft diffused sunlight highlight gliding smoothly across center frame (no hard edges!) */}
              {isCenter && !reducedMotion && (
                <motion.div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-x-[40%] -inset-y-[20%] z-30"
                  style={{
                    background:
                      'radial-gradient(ellipse 38% 68% at 50% 42%, rgba(255,253,247,0.22) 0%, rgba(255,252,244,0.06) 48%, transparent 72%)',
                    x: sheenX,
                  }}
                />
              )}

              {/* Smooth GPU-coordinated expand/collapse preview window (no layout height bounce!) */}
              <div
                className="w-full grid"
                style={{
                  gridTemplateRows: isCenter ? '1fr' : '0fr',
                  opacity: isCenter ? 1 : 0,
                  transition: reducedMotion
                    ? 'opacity 0.15s ease'
                    : 'grid-template-rows 0.44s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease',
                }}
              >
                <div className="overflow-hidden min-h-0">
                  <div
                    className="w-full"
                    style={{
                      height: `${previewHeight}px`,
                      paddingBottom: isTightHeight ? '7px' : '9px',
                    }}
                  >
                    <ProjectPreviewUI kind={project.previewKind} compact={isTightHeight} />
                  </div>
                </div>
              </div>

              {/* Project Title */}
              <h3
                className="serif font-semibold text-[#2D211A] tracking-[-0.015em] leading-[1.12] w-full truncate"
                style={{
                  fontSize: isCenter
                    ? isTightHeight
                      ? '1.08rem'
                      : '1.32rem'
                    : '1.32rem',
                }}
              >
                {project.title}
              </h3>

              {/* Terracotta Subtitle */}
              <p
                className="font-medium text-[#C4704D] leading-snug mt-0.5 w-full truncate"
                style={{
                  fontSize: isCenter ? (isTightHeight ? '0.68rem' : '0.73rem') : '0.8rem',
                }}
              >
                {isCenter ? project.subtitle : project.shortSubtitle}
              </p>

              {/* Smoothly collapsible concise description (expanded center only when vertical height allows) */}
              <div
                className="w-full grid"
                style={{
                  gridTemplateRows: isCenter && !isTightHeight ? '1fr' : '0fr',
                  opacity: isCenter && !isTightHeight ? 1 : 0,
                  transition: reducedMotion
                    ? 'opacity 0.14s ease'
                    : 'grid-template-rows 0.4s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.28s ease',
                }}
              >
                <div className="overflow-hidden min-h-0">
                  <p className="text-[10.5px] leading-[1.35] text-[#6B5A4D] max-w-[36ch] mx-auto pt-1 line-clamp-2">
                    {project.description}
                  </p>
                </div>
              </div>

              {/* Muted Stack Pill Tags */}
              <div
                className={`flex flex-wrap gap-1 w-full ${
                  isCenter ? (isTightHeight ? 'mt-1.5 justify-center' : 'mt-2 justify-center') : 'mt-2 justify-start'
                }`}
              >
                {project.tags.slice(0, isCenter ? (isTightHeight ? 3 : 4) : 3).map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-[2px] rounded-full font-medium text-[#4D3E33] whitespace-nowrap"
                    style={{
                      background: '#EFE5D8',
                      border: '1px solid rgba(154, 124, 96, 0.16)',
                      fontSize: isCenter ? '9px' : '10px',
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Action Row — guaranteed single crisp horizontal row, NEVER cropped! */}
              <div
                className={`flex items-center gap-x-2 w-full ${
                  isCenter
                    ? isTightHeight
                      ? 'mt-2 justify-center flex-nowrap'
                      : 'mt-2.5 justify-center flex-nowrap'
                    : 'mt-2.5 justify-start flex-wrap'
                }`}
              >
                {isCenter && project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[9.5px] sm:text-[10px] font-semibold text-white no-underline transition-colors duration-200 hover:bg-[#AE5D3C] whitespace-nowrap shrink-0"
                    style={{ background: '#C4704D' }}
                  >
                    <span>Live Demo</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                )}
                {isCenter && project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[9.5px] sm:text-[10px] font-semibold text-[#2D211A] no-underline transition-colors duration-200 hover:bg-[#EAE0D2] whitespace-nowrap shrink-0"
                    style={{
                      background: '#FBF7F0',
                      border: '1px solid rgba(140, 92, 59, 0.22)',
                    }}
                  >
                    <Github className="w-3 h-3 text-[#7E5438]" />
                    <span>GitHub</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenCaseStudy(project);
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-[#B5613F] bg-transparent border-0 p-0 cursor-pointer transition-colors duration-200 hover:text-[#8E4326] whitespace-nowrap shrink-0"
                  style={{ fontSize: isCenter ? '10.5px' : '12px' }}
                >
                  <span>{isCenter ? 'Case Study' : 'View Case Study'}</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </motion.article>
        </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
});

export default function Projects({ personalInfo }: ProjectsProps) {
  // Initial gallery arrangement: Helping Bug left, CareerCompass center, E-Raktkosh right
  const railProjects = useMemo<ProjectItem[]>(() => {
    if (PROJECTS.length >= 3) {
      return [PROJECTS[1], PROJECTS[0], ...PROJECTS.slice(2)];
    }
    return PROJECTS;
  }, []);

  const total = railProjects.length;
  const [stepIndex, setStepIndex] = useState<number>(total >= 3 ? 1 : 0);
  const [swingSignal, setSwingSignal] = useState<{ dir: number; tick: number }>({
    dir: 0,
    tick: 0,
  });
  const [caseStudyProject, setCaseStudyProject] = useState<ProjectItem | null>(null);
  const [sectionActive, setSectionActive] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [stageMetrics, setStageMetrics] = useState({ width: 1120, height: 420 });
  const [resumeToast, setResumeToast] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const swipeStartXRef = useRef<number | null>(null);
  const swipeStartYRef = useRef<number | null>(null);
  const horizCooldownRef = useRef<number>(0);
  const toastTimerRef = useRef<number | null>(null);

  // Zero-re-render GPU mouse parallax & center frame 3D tilt
  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);
  const smoothMouseX = useSpring(rawMouseX, { stiffness: 120, damping: 24, mass: 0.5 });
  const smoothMouseY = useSpring(rawMouseY, { stiffness: 120, damping: 24, mass: 0.5 });
  const mouseTiltY = useTransform(smoothMouseX, [-1, 1], [-3.2, 3.2]);
  const mouseTiltX = useTransform(smoothMouseY, [-1, 1], [2.4, -2.4]);
  const sheenX = useTransform(smoothMouseX, [-1, 1], ['-18%', '18%']);
  const slatsParallaxX = useTransform(smoothMouseX, [-1, 1], [6, -6]);
  const railParallaxX = useTransform(smoothMouseX, [-1, 1], [2.5, -2.5]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageMetrics({ width: rect.width, height: rect.height });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  // Page 03 / 07 -> index 2, hash '#projects'
  useEffect(() => {
    const checkHash = () => setSectionActive(window.location.hash === '#projects');
    checkHash();
    const onSectionChange = (e: Event) => {
      const detail = (e as CustomEvent<{ index?: number; hash?: string }>).detail;
      if (detail?.hash) {
        setSectionActive(detail.hash === '#projects');
      } else if (typeof detail?.index === 'number') {
        setSectionActive(detail.index === 2);
      }
    };
    window.addEventListener('portfolio:sectionchange', onSectionChange);
    window.addEventListener('hashchange', checkHash);
    return () => {
      window.removeEventListener('portfolio:sectionchange', onSectionChange);
      window.removeEventListener('hashchange', checkHash);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const shiftBy = useCallback(
    (delta: number) => {
      if (delta === 0 || total <= 1) return;
      setStepIndex((prev) => prev + delta);
      setSwingSignal((prev) => ({ dir: delta > 0 ? 1 : -1, tick: prev.tick + 1 }));
    },
    [total]
  );

  // ArrowLeft / ArrowRight when Page 03 / 07 is active
  useEffect(() => {
    if (!sectionActive || caseStudyProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        shiftBy(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        shiftBy(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sectionActive, caseStudyProject, shiftBy]);

  const handleStageMouseMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (reducedMotion) return;
      const rect = e.currentTarget.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      rawMouseX.set(nx);
      rawMouseY.set(ny);
    },
    [reducedMotion, rawMouseX, rawMouseY]
  );

  const handleStageMouseLeave = useCallback(() => {
    rawMouseX.set(0);
    rawMouseY.set(0);
  }, [rawMouseX, rawMouseY]);

  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLElement>) => {
      if (!sectionActive || caseStudyProject) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.4 && Math.abs(e.deltaX) > 26) {
        const now = performance.now();
        if (now < horizCooldownRef.current) return;
        horizCooldownRef.current = now + 520;
        shiftBy(e.deltaX > 0 ? 1 : -1);
      }
    },
    [sectionActive, caseStudyProject, shiftBy]
  );

  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLElement>) => {
    if (e.touches.length !== 1) return;
    swipeStartXRef.current = e.touches[0].clientX;
    swipeStartYRef.current = e.touches[0].clientY;
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent<HTMLElement>) => {
      if (swipeStartXRef.current === null || swipeStartYRef.current === null) return;
      const dx = swipeStartXRef.current - e.changedTouches[0].clientX;
      const dy = swipeStartYRef.current - e.changedTouches[0].clientY;
      swipeStartXRef.current = null;
      swipeStartYRef.current = null;
      if (Math.abs(dx) > Math.abs(dy) * 1.3 && Math.abs(dx) > 42) {
        shiftBy(dx > 0 ? 1 : -1);
      }
    },
    [shiftBy]
  );

  const showNotice = useCallback((message: string) => {
    setResumeToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setResumeToast(null), 2600);
  }, []);

  const handleDownloadResume = useCallback(() => {
    if (!personalInfo?.resume) {
      showNotice('Resume file is currently unavailable.');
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
      link.download = `${personalInfo.name || 'Aditya_Yadav'}_Resume.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      showNotice('Resume download started.');
    } catch {
      showNotice('Could not download resume.');
    }
  }, [personalInfo, showNotice]);

  // ── EXACT NON-OVERLAPPING SLOT & HEIGHT MATH ──
  const isCompact = stageMetrics.width < 760;
  const railTopY = Math.round(Math.max(16, Math.min(30, stageMetrics.height * 0.068)));
  const availableBelowRail = Math.max(210, stageMetrics.height - railTopY);
  const isTightHeight = availableBelowRail < 328;

  // Horizontal math: reserve arrow gutters on BOTH sides + clean wood-slat gap between every board!
  const arrowGutter = isCompact ? 46 : 66;
  const trackW = Math.max(280, stageMetrics.width - arrowGutter * 2);
  const gap = isCompact ? 20 : Math.max(22, Math.min(40, trackW * 0.032));
  const centerCardW = isCompact
    ? Math.max(264, Math.min(trackW - 8, 336))
    : Math.round(Math.min(394, Math.max(256, (trackW - 2 * gap) / (1 + 2 * SIDE_SCALE))));
  const sideSlotX = isCompact
    ? Math.round(centerCardW * 0.94 + gap)
    : Math.round(centerCardW * (0.5 + SIDE_SCALE / 2) + gap);
  const offSlotX = Math.round(sideSlotX + centerCardW * 0.85);

  // Vertical math: guarantee center board (with Live Demo / GitHub / Case Study row!) ALWAYS sits fully inside niche!
  const centerTopOffset = isTightHeight ? 12 : 18;
  // Realistic chrome budgets (oak frame + mat padding + title + subtitle + [desc] + tags + single action row)
  const centerChromeEstimate = isTightHeight ? 142 : 194;
  const maxPreviewH = availableBelowRail - centerTopOffset - centerChromeEstimate - 14;
  const previewHeight = Math.round(Math.max(66, Math.min(168, maxPreviewH)));

  const compactCardEstH = 152;
  const sideTopOffset = Math.round(
    Math.max(22, Math.min(64, (availableBelowRail - compactCardEstH * SIDE_SCALE) * 0.42))
  );
  const rodHeight = Math.max(sideTopOffset, centerTopOffset) + 18;
  const activeLogicalIdx = wrapIndex(stepIndex, total);

  return (
    <section
      id="projects"
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onMouseMove={handleStageMouseMove}
      onMouseLeave={handleStageMouseLeave}
      aria-label="Featured Projects Gallery"
      className="relative w-full h-full overflow-hidden flex flex-col select-none"
      style={{
        background: 'linear-gradient(128deg, #F3ECE2 0%, #EFE6DA 34%, #E8DCCB 68%, #DFD1BF 100%)',
      }}
    >
      {/* Subtle limewash mottled plaster texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundImage: `
            radial-gradient(ellipse 38% 34% at 18% 16%, rgba(255,251,244,0.62) 0%, transparent 70%),
            radial-gradient(ellipse 34% 28% at 72% 18%, rgba(210,192,171,0.34) 0%, transparent 72%),
            radial-gradient(ellipse 42% 30% at 86% 42%, rgba(196,177,154,0.28) 0%, transparent 70%),
            radial-gradient(ellipse 28% 24% at 48% 12%, rgba(250,244,235,0.45) 0%, transparent 70%)
          `,
        }}
      />

      {/* Fine mineral plaster grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.036]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 220 220' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundSize: '220px 220px',
        }}
      />

      {/* Soft diagonal morning window light from upper-left */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
        <div
          style={{
            position: 'absolute',
            top: '-18%',
            left: '-6%',
            width: '44%',
            height: '120%',
            background:
              'linear-gradient(122deg, rgba(255,252,245,0.68) 0%, rgba(255,250,240,0.40) 48%, transparent 82%)',
            transform: 'skewX(-18deg)',
            filter: 'blur(6px)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '2%',
            left: '-8%',
            width: '36%',
            height: '18px',
            background: 'rgba(176, 155, 132, 0.20)',
            transform: 'rotate(29deg)',
            filter: 'blur(5px)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '28%',
            left: '-6%',
            width: '32%',
            height: '16px',
            background: 'rgba(176, 155, 132, 0.16)',
            transform: 'rotate(29deg)',
            filter: 'blur(6px)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '-10%',
            left: '21%',
            width: '22px',
            height: '62%',
            background: 'rgba(176, 155, 132, 0.15)',
            transform: 'rotate(-16deg)',
            filter: 'blur(5px)',
          }}
        />
      </div>

      {/* ════════════════ PERSISTENT FLOATING TOP CHROME ════════════════ */}
      <header className="relative z-40 flex-none flex items-center justify-between gap-3 px-4 sm:px-7 pt-2.5 sm:pt-3.5">
        <nav
          aria-label="Primary navigation"
          className="inline-flex items-center gap-1 sm:gap-1.5 p-1 rounded-full max-w-full overflow-x-auto"
          style={{
            background: 'rgba(248, 242, 234, 0.88)',
            border: '1px solid rgba(154, 124, 96, 0.18)',
            boxShadow: '0 8px 24px rgba(45, 33, 26, 0.08), inset 0 1px 0 rgba(255,255,255,0.88)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
          }}
        >
          <a
            href="#hero"
            aria-label="Back to Intro"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold tracking-tight text-white no-underline flex-none transition-transform duration-200 hover:scale-105"
            style={{
              background: 'linear-gradient(145deg, #CF7B56 0%, #B86340 100%)',
              boxShadow: '0 2px 8px rgba(184, 99, 64, 0.30)',
            }}
          >
            AY
          </a>
          <div className="flex items-center gap-0.5 pr-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="px-2.5 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-[12px] font-medium whitespace-nowrap shrink-0 no-underline transition-colors duration-200"
                style={
                  item.active
                    ? {
                        background: '#C4704D',
                        color: '#FFFFFF',
                        boxShadow: '0 3px 10px rgba(196, 112, 77, 0.28)',
                      }
                    : { color: '#46372C' }
                }
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDownloadResume}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 h-9 sm:h-10 rounded-full text-[10.5px] sm:text-[11px] font-semibold tracking-[0.12em] uppercase text-[#5C3A28] cursor-pointer whitespace-nowrap shrink-0 transition-all duration-200 hover:bg-[#FFFFFF]"
            style={{
              background: 'rgba(248, 242, 234, 0.88)',
              border: '1px solid rgba(154, 124, 96, 0.18)',
              boxShadow: '0 8px 22px rgba(45, 33, 26, 0.08), inset 0 1px 0 rgba(255,255,255,0.88)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
            }}
          >
            <Download className="w-3.5 h-3.5 text-[#A45B3A]" strokeWidth={2} />
            <span className="hidden sm:inline">Resume</span>
          </button>

          <a
            href="#connect"
            aria-label="Go to contact section"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-[#5C3A28] no-underline shrink-0 transition-all duration-200 hover:bg-[#FFFFFF]"
            style={{
              background: 'rgba(248, 242, 234, 0.88)',
              border: '1px solid rgba(154, 124, 96, 0.18)',
              boxShadow: '0 8px 22px rgba(45, 33, 26, 0.08), inset 0 1px 0 rgba(255,255,255,0.88)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
            }}
          >
            <Mail className="w-4 h-4 text-[#7D4B33]" strokeWidth={1.85} />
          </a>
        </div>
      </header>

      <AnimatePresence>
        {resumeToast && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="fixed top-[64px] right-7 z-50 px-4 py-2 rounded-full text-xs font-medium text-[#2D211A]"
            style={{
              background: '#FBF7F0',
              border: '1px solid rgba(196, 112, 77, 0.3)',
              boxShadow: '0 10px 24px rgba(45, 33, 26, 0.12)',
            }}
          >
            {resumeToast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ════════════════ CENTERED EDITORIAL HEADER ════════════════ */}
      <div
        className="relative z-20 flex-none flex flex-col items-center text-center px-5"
        style={{
          marginTop: 'clamp(2px, 0.9vh, 12px)',
          marginBottom: 'clamp(6px, 1.5vh, 18px)',
        }}
      >
        <span
          className="inline-flex items-center gap-2 px-3.5 py-0.5 sm:py-1 rounded-full text-[9.5px] sm:text-[10px] font-semibold tracking-[0.2em] uppercase text-[#9A5335]"
          style={{
            background: 'rgba(249, 244, 237, 0.88)',
            border: '1px solid rgba(169, 134, 96, 0.18)',
            boxShadow: '0 4px 12px rgba(45, 33, 26, 0.05), inset 0 1px 0 rgba(255,255,255,0.85)',
          }}
        >
          <span className="w-[5px] h-[5px] rounded-full bg-[#C4704D]" />
          Selected Works
        </span>

        <h2
          className="serif font-semibold tracking-[-0.02em] text-[#2D211A] leading-[1.06] mt-1.5"
          style={{
            fontSize: 'clamp(1.8rem, min(3.7vw, 5.4vh), 3.4rem)',
            textWrap: 'balance',
          }}
        >
          Featured <span className="italic font-normal text-[#C4704D]">Projects</span>
        </h2>

        <span
          aria-hidden="true"
          className="block mt-1.5 rounded-full"
          style={{ width: '42px', height: '2px', background: '#C4704D' }}
        />

        <p
          className="mt-1.5 font-normal text-[#56463B] max-w-md"
          style={{ fontSize: 'clamp(0.74rem, 0.9vw, 0.88rem)' }}
        >
          Click any frame along the track to spotlight a build.
        </p>
      </div>

      {/* ════════════════ RECESSED NICHE + 3D BRASS RAIL + 2-STEP DAIS ════════════════ */}
      <div className="relative z-10 flex-1 min-h-0 flex flex-col justify-end w-full">
        <div className="relative mx-auto w-full flex flex-col items-center flex-1 min-h-0 justify-end">
          {/* Recessed Plaster Opening Frame (scales smoothly with available height — NEVER overflows 100vh!) */}
          <div
            className="relative flex-1 min-h-0 flex flex-col"
            style={{
              width: 'min(93vw, 1280px)',
              maxHeight: '495px',
              boxShadow: 'inset 0 18px 26px -14px rgba(82, 60, 40, 0.34)',
            }}
          >
            {/* Top Plaster Overhang Soffit Depth */}
            <div
              aria-hidden="true"
              className="pointer-events-none relative z-30 flex-none w-full"
              style={{
                height: 'clamp(10px, 1.3vw, 15px)',
                background: 'linear-gradient(180deg, #D5C5B2 0%, #EFE5D8 38%, #C4B09A 100%)',
                boxShadow: '0 8px 18px rgba(72, 52, 34, 0.24)',
              }}
            />

            {/* Main Niche Cavity */}
            <div className="relative flex-1 min-h-0 flex">
              {/* Left Sunlit Plaster Jamb Reveal */}
              <div
                aria-hidden="true"
                className="relative z-30 flex-none hidden sm:block"
                style={{
                  width: 'clamp(28px, 4.2vw, 56px)',
                  background: 'linear-gradient(90deg, #F5EEE4 0%, #E7DACA 65%, #CDBBA6 100%)',
                  clipPath: 'polygon(0 0, 100% 2.5%, 100% 100%, 0 100%)',
                  boxShadow: 'inset -8px 0 14px -8px rgba(74, 52, 32, 0.24)',
                }}
              />

              {/* Fluted Honey-Oak Wood Slat Wall & True 3D Gallery Stage */}
              <div
                ref={stageRef}
                className="relative flex-1 min-w-0 overflow-hidden"
                style={{
                  backgroundColor: '#9A6B3E',
                }}
              >
                {/* Parallax Fluted Honey-Oak Slat Back Wall */}
                <motion.div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-3 -right-3 z-0"
                  style={{
                    x: reducedMotion ? 0 : slatsParallaxX,
                    backgroundImage: `
                      linear-gradient(118deg, rgba(255,244,224,0.22) 0%, rgba(255,240,214,0.06) 36%, rgba(44,26,12,0.14) 100%),
                      linear-gradient(180deg, rgba(54,32,14,0.34) 0%, rgba(54,32,14,0.06) 20%, transparent 45%, rgba(48,28,12,0.14) 100%),
                      repeating-linear-gradient(
                        90deg,
                        #6B4422 0px,
                        #8B5E34 2px,
                        #C18F5B 4.5px,
                        #D7AB78 7px,
                        #B68450 9.5px,
                        #9A6A3C 11.5px,
                        #633E1E 13px
                      )
                    `,
                  }}
                />

                {/* Soft ceiling overhang shadow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 right-0 z-10"
                  style={{
                    height: '52px',
                    background:
                      'linear-gradient(180deg, rgba(46,28,14,0.36) 0%, rgba(46,28,14,0.12) 48%, transparent 100%)',
                  }}
                />

                {/* Soft diagonal sunlight patch across lower-left slats */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10"
                  style={{
                    background:
                      'linear-gradient(114deg, rgba(255,248,232,0.22) 0%, rgba(255,246,226,0.08) 34%, transparent 56%)',
                  }}
                />

                {/* Horizontal Brushed Antique-Brass Gallery Rail + 4 Ceiling Brackets */}
                <motion.div
                  className="absolute left-0 right-0 z-20 pointer-events-none"
                  style={{
                    top: `${railTopY}px`,
                    x: reducedMotion ? 0 : railParallaxX,
                  }}
                  aria-hidden="true"
                >
                  <div className="absolute inset-x-0 bottom-0 flex justify-between px-[8%] sm:px-[11%]">
                    {[0, 1, 2, 3].map((b) => (
                      <div key={b} className="relative flex flex-col items-center">
                        <div
                          style={{
                            width: '18px',
                            height: '5px',
                            borderRadius: '2px',
                            background: 'linear-gradient(90deg, #7A5828 0%, #DFC082 50%, #735224 100%)',
                            boxShadow: '0 2px 4px rgba(42, 26, 10, 0.36)',
                          }}
                        />
                        <div
                          style={{
                            width: '5px',
                            height: `${railTopY + 2}px`,
                            background: 'linear-gradient(90deg, #785625 0%, #E6CB8F 46%, #8F6A34 100%)',
                            boxShadow: '2px 2px 5px rgba(38, 22, 8, 0.36)',
                          }}
                        />
                        <div
                          style={{
                            width: '13px',
                            height: '13px',
                            marginTop: '-3px',
                            borderRadius: '3px',
                            background:
                              'linear-gradient(180deg, #9A753C 0%, #F0D69B 38%, #A88142 74%, #6D4E22 100%)',
                            boxShadow: '0 3px 6px rgba(34, 20, 8, 0.42)',
                          }}
                        />
                      </div>
                    ))}
                  </div>

                  {/* Rail drop shadow onto fluted oak */}
                  <div
                    className="absolute left-0 right-0"
                    style={{
                      top: '10px',
                      height: '14px',
                      background: 'linear-gradient(180deg, rgba(36, 20, 8, 0.38) 0%, transparent 100%)',
                      filter: 'blur(2px)',
                    }}
                  />

                  {/* Main horizontal cylindrical brass rail */}
                  <div
                    className="relative w-full"
                    style={{
                      height: '9px',
                      background:
                        'linear-gradient(180deg, #946F37 0%, #DFC082 26%, #F3DCAB 44%, #C9A361 68%, #8F6A34 90%, #64461E 100%)',
                      boxShadow: '0 4px 10px rgba(36, 20, 8, 0.36)',
                    }}
                  />

                  {/* Side wall brass rosettes */}
                  <div
                    className="hidden sm:block absolute -left-1 top-1/2 -translate-y-1/2"
                    style={{
                      width: '12px',
                      height: '22px',
                      borderRadius: '0 5px 5px 0',
                      background:
                        'linear-gradient(180deg, #7A5828 0%, #E7CA8E 42%, #8F6A34 80%, #5F421B 100%)',
                      boxShadow: '2px 2px 6px rgba(34, 20, 8, 0.38)',
                    }}
                  />
                  <div
                    className="hidden sm:block absolute -right-1 top-1/2 -translate-y-1/2"
                    style={{
                      width: '12px',
                      height: '22px',
                      borderRadius: '5px 0 0 5px',
                      background:
                        'linear-gradient(180deg, #7A5828 0%, #E7CA8E 42%, #8F6A34 80%, #5F421B 100%)',
                      boxShadow: '-2px 2px 6px rgba(34, 20, 8, 0.38)',
                    }}
                  />
                </motion.div>

                {/* Left / Right Circular Carousel Arrow Buttons (guaranteed gutter — ZERO overlap!) */}
                <button
                  type="button"
                  onClick={() => shiftBy(-1)}
                  aria-label="Previous project"
                  className="absolute left-2 sm:left-3.5 top-1/2 -translate-y-1/2 z-40 w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center cursor-pointer transition-all duration-200 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4704D]"
                  style={{
                    background: 'rgba(247, 241, 231, 0.94)',
                    border: '1px solid rgba(190, 152, 102, 0.44)',
                    color: '#5C3F28',
                    boxShadow:
                      '0 6px 18px rgba(36, 22, 10, 0.24), inset 0 1px 0 rgba(255,255,255,0.9)',
                  }}
                >
                  <ChevronLeft className="w-5 h-5" strokeWidth={1.85} />
                </button>
                <button
                  type="button"
                  onClick={() => shiftBy(1)}
                  aria-label="Next project"
                  className="absolute right-2 sm:right-3.5 top-1/2 -translate-y-1/2 z-40 w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center cursor-pointer transition-all duration-200 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4704D]"
                  style={{
                    background: 'rgba(247, 241, 231, 0.94)',
                    border: '1px solid rgba(190, 152, 102, 0.44)',
                    color: '#5C3F28',
                    boxShadow:
                      '0 6px 18px rgba(36, 22, 10, 0.24), inset 0 1px 0 rgba(255,255,255,0.9)',
                  }}
                >
                  <ChevronRight className="w-5 h-5" strokeWidth={1.85} />
                </button>

                {/* Isolated Perspective Stage for Suspended Gallery Frames (ZERO Z-plane wall slicing!) */}
                <div
                  className="absolute left-0 right-0 bottom-0 z-20"
                  style={{
                    top: `${railTopY}px`,
                    isolation: 'isolate',
                    perspective: '1380px',
                    perspectiveOrigin: '50% 42%',
                  }}
                >
                  <AnimatePresence initial={false}>
                    {VISIBLE_OFFSETS.map((offset) => {
                      const virtualIdx = stepIndex + offset;
                      const project = railProjects[wrapIndex(virtualIdx, total)];
                      const isCenter = offset === 0;
                      const isSide = Math.abs(offset) === 1;

                      const targetX =
                        offset === 0
                          ? 0
                          : offset === -1
                          ? -sideSlotX
                          : offset === 1
                          ? sideSlotX
                          : offset < 0
                          ? -offSlotX
                          : offSlotX;

                      const targetScale = isCenter ? 1 : isSide ? SIDE_SCALE : 0.68;
                      const targetOpacity = isCenter ? 1 : isSide ? (isCompact ? 0.5 : 0.96) : 0;
                      const targetY = isCenter ? centerTopOffset : sideTopOffset;
                      const targetRotateY = isCenter ? 0 : offset === -1 ? 14 : offset === 1 ? -14 : offset < 0 ? 26 : -26;

                      return (
                        <HangingFrame
                          key={virtualIdx}
                          project={project}
                          offset={offset}
                          swingSignal={swingSignal}
                          centerCardW={centerCardW}
                          targetX={targetX}
                          targetY={targetY}
                          targetScale={targetScale}
                          targetRotateY={targetRotateY}
                          targetOpacity={targetOpacity}
                          previewHeight={previewHeight}
                          isCompact={isCompact}
                          isTightHeight={isTightHeight}
                          rodHeight={rodHeight}
                          reducedMotion={reducedMotion}
                          mouseTiltX={mouseTiltX}
                          mouseTiltY={mouseTiltY}
                          sheenX={sheenX}
                          onShift={shiftBy}
                          onOpenCaseStudy={setCaseStudyProject}
                        />
                      );
                    })}
                  </AnimatePresence>
                </div>
              </div>

              {/* Right Shaded Plaster Jamb Reveal */}
              <div
                aria-hidden="true"
                className="relative z-30 flex-none hidden sm:block"
                style={{
                  width: 'clamp(28px, 4.2vw, 56px)',
                  background: 'linear-gradient(270deg, #E2D5C4 0%, #D7C8B5 62%, #C1B09B 100%)',
                  clipPath: 'polygon(0 2.5%, 100% 0, 100% 100%, 0 100%)',
                  boxShadow: 'inset 8px 0 14px -8px rgba(74, 52, 32, 0.24)',
                }}
              />
            </div>
          </div>

          {/* ── Low 2-Step Curved Cream Limewash Dais + Botanical Accents ── */}
          <div className="relative flex-none w-full flex flex-col items-center z-30">
            {/* Botanical Accents seated cleanly ON TOP of Step 1's sunlit surface in front of the jamb corners */}
            <div
              className="pointer-events-none absolute z-40 hidden sm:block"
              style={{
                width: 'min(93vw, 1280px)',
                top: 0,
                left: '50%',
                transform: 'translateX(-50%)',
              }}
            >
              <TerracottaSucculentSVG
                className="absolute"
                style={{
                  width: 'clamp(50px, 4.8vw, 72px)',
                  left: '0.6%',
                  bottom: '-10px',
                }}
              />
              <CeramicBudVaseSVG
                className="absolute"
                style={{
                  width: 'clamp(54px, 5.2vw, 78px)',
                  right: '0.4%',
                  bottom: '-10px',
                }}
              />
            </div>

            {/* Step 1 (Upper curved limewash cream step) */}
            <div
              aria-hidden="true"
              className="relative"
              style={{
                width: 'min(94vw, 1310px)',
                height: 'clamp(16px, 2.3vh, 26px)',
                background:
                  'linear-gradient(108deg, #FAF4EB 0%, #F2EAE0 36%, #E8DDD0 74%, #DDD0BF 100%)',
                borderRadius: '0 0 50% 50% / 0 0 16px 16px',
                borderBottom: '6px solid #DFD2C0',
                boxShadow:
                  'inset 0 8px 14px -8px rgba(86, 62, 40, 0.24), 0 8px 14px -4px rgba(72, 52, 34, 0.20)',
              }}
            />

            {/* Step 2 (Lower wide curved limewash cream step) */}
            <div
              aria-hidden="true"
              className="relative -mt-[2px]"
              style={{
                width: 'min(97.5vw, 1390px)',
                height: 'clamp(18px, 2.5vh, 28px)',
                background:
                  'linear-gradient(108deg, #FBF6EE 0%, #F1E9DD 38%, #E6DBCC 76%, #DACBB8 100%)',
                borderRadius: '0 0 50% 50% / 0 0 20px 20px',
                borderBottom: '7px solid #D5C5B2',
                boxShadow: '0 14px 24px -8px rgba(72, 52, 34, 0.22)',
              }}
            />

            {/* Honed Warm Travertine Floor Band (#F2EAE0) */}
            <div
              aria-hidden="true"
              className="relative -mt-[10px] w-full flex-none -z-10"
              style={{
                height: 'clamp(28px, 4.4vh, 52px)',
                backgroundImage: `
                  linear-gradient(112deg, rgba(255,252,245,0.48) 0%, transparent 38%, rgba(154,132,108,0.16) 100%),
                  linear-gradient(90deg, rgba(168,146,120,0.16) 1px, transparent 1px),
                  linear-gradient(180deg, #EDE3D6 0%, #F2EAE0 58%, #E8DCCC 100%)
                `,
                backgroundSize: '100% 100%, 160px 100%, 100% 100%',
                borderTop: '1px solid rgba(160, 138, 112, 0.16)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Mobile dot pagination bar */}
      <div className="sm:hidden absolute bottom-3 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F8F2EA]/90 border border-[#9A7C60]/20">
        {railProjects.map((p, idx) => (
          <button
            key={p.id}
            type="button"
            aria-label={`View ${p.title}`}
            onClick={() => {
              let diff = idx - activeLogicalIdx;
              if (diff > total / 2) diff -= total;
              if (diff < -total / 2) diff += total;
              shiftBy(diff);
            }}
            className="h-2 rounded-full border-0 p-0 cursor-pointer transition-all duration-300"
            style={{
              width: idx === activeLogicalIdx ? '18px' : '7px',
              background: idx === activeLogicalIdx ? '#C4704D' : '#D5C3B0',
            }}
          />
        ))}
      </div>

      {/* Bottom-Right "Scroll to explore" pill (directly left of FullPageScroll's 03 / 07) */}
      <div
        className="pointer-events-none hidden sm:flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-medium tracking-[0.02em] text-[#4E3E32]"
        style={{
          position: 'absolute',
          bottom: '1.75rem',
          right: '6.65rem',
          zIndex: 40,
          background: 'rgba(248, 242, 234, 0.90)',
          border: '1px solid rgba(154, 124, 96, 0.16)',
          boxShadow: '0 6px 16px rgba(45, 33, 26, 0.08)',
        }}
      >
        <Mouse className="w-3.5 h-3.5 text-[#7E5438]" strokeWidth={1.75} />
        <span>Scroll to explore</span>
      </div>

      {/* Case Study Lightbox Modal */}
      <ProjectCaseStudyModal
        project={caseStudyProject}
        onClose={() => setCaseStudyProject(null)}
        reducedMotion={reducedMotion}
      />
    </section>
  );
}
