import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight, Github, X } from 'lucide-react';
import { ProjectItem } from '../../data/projects';
import { ProjectPreviewUI } from './ProjectPreviewUI';

interface ProjectCaseStudyModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  reducedMotion: boolean;
}

export const ProjectCaseStudyModal: React.FC<ProjectCaseStudyModalProps> = ({
  project,
  onClose,
  reducedMotion,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.12 : 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-8"
          style={{
            background: 'rgba(34, 24, 18, 0.56)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
          }}
        >
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            transition={
              reducedMotion
                ? { duration: 0.14 }
                : { type: 'spring', stiffness: 280, damping: 30, mass: 0.85 }
            }
            onClick={(e) => e.stopPropagation()}
            onWheel={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl max-h-[86vh] overflow-y-auto rounded-[16px]"
            style={{
              background: '#F7F1E7',
              border: '8px solid #D2B086',
              boxShadow: '0 32px 72px rgba(24, 16, 10, 0.36), inset 0 1px 0 rgba(255,255,255,0.82)',
            }}
          >
            {/* Close button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close case study"
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition-colors duration-200 hover:bg-[#E7D8C5] text-[#2D211A]"
              style={{
                background: 'rgba(247, 241, 231, 0.92)',
                border: '1px solid rgba(140, 92, 59, 0.22)',
              }}
            >
              <X className="w-4 h-4" />
            </button>

            {/* Preview visual band */}
            <div
              className="w-full aspect-[16/9] p-4 sm:p-5 flex items-center justify-center"
              style={{
                background: 'linear-gradient(180deg, #EFE5D8 0%, #E5D7C4 100%)',
                borderBottom: '1px solid rgba(169, 134, 96, 0.22)',
              }}
            >
              {project.screenshot && !imgFailed ? (
                <img
                  src={project.screenshot}
                  alt={project.title}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-contain rounded-[8px]"
                  style={{
                    boxShadow: '0 10px 28px rgba(45, 33, 26, 0.14)',
                    background: '#120D0A',
                  }}
                />
              ) : (
                <div className="w-full h-full max-w-lg">
                  <ProjectPreviewUI kind={project.previewKind} />
                </div>
              )}
            </div>

            {/* Editorial case study content */}
            <div className="p-6 sm:p-8 flex flex-col gap-5">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-medium tracking-[0.06em] text-[#7E6C5E]">
                  <span className="tabular-nums">{project.caseStudy.year}</span>
                  <span aria-hidden="true">·</span>
                  <span>{project.caseStudy.role}</span>
                </div>
                <h3
                  id="case-study-title"
                  className="serif text-2xl sm:text-3xl font-semibold text-[#2D211A] mt-1 tracking-tight"
                >
                  {project.title}
                </h3>
                <p className="text-sm font-medium text-[#C4704D] mt-0.5">{project.subtitle}</p>
              </div>

              <p className="text-sm sm:text-[15px] leading-relaxed text-[#4A3B31]">
                {project.caseStudy.overview}
              </p>

              <div
                className="pt-4 flex flex-col gap-2.5"
                style={{ borderTop: '1px solid rgba(140, 92, 59, 0.16)' }}
              >
                <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7E6C5E]">
                  Key Engineering Highlights
                </h4>
                <ul className="flex flex-col gap-2 m-0 pl-4 text-sm text-[#3A2E25] leading-relaxed list-disc marker:text-[#C4704D]">
                  {project.caseStudy.highlights.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              <div
                className="pt-4 flex flex-col gap-1.5"
                style={{ borderTop: '1px solid rgba(140, 92, 59, 0.16)' }}
              >
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7E6C5E]">
                  Architecture
                </span>
                <p className="text-[13px] text-[#5B493B]">{project.caseStudy.architecture}</p>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#B57252] mt-1">
                  {project.tags.map((tag, i) => (
                    <React.Fragment key={tag}>
                      {i > 0 && <span aria-hidden="true" className="text-[#C8B29A]">·</span>}
                      <span>{tag}</span>
                    </React.Fragment>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold text-white no-underline transition-colors duration-200 hover:bg-[#AE5D3C]"
                    style={{ background: '#C4704D' }}
                  >
                    <span>Live Demo</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold text-[#2D211A] no-underline transition-colors duration-200 hover:bg-[#ECE1D2]"
                    style={{
                      background: '#FBF7F0',
                      border: '1px solid rgba(140, 92, 59, 0.24)',
                    }}
                  >
                    <Github className="w-3.5 h-3.5 text-[#8A5134]" />
                    <span>GitHub</span>
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
