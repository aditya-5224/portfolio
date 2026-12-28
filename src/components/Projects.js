import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ExternalLink, Github, X, ArrowUpRight } from 'lucide-react';
import { TiltCard3D, MagneticButton } from './ui/GlassUI.js';

/* ─────────────────────────── DATA ─────────────────────────── */
const projectsList = [
  {
    id: 1,
    title: 'Career Compass',
    subtitle: 'AI Career Engineering Platform',
    description:
      'An AI-powered career guidance and engineering platform built with Next.js, Node.js, MongoDB, and the Gemini API to help learners map skills and growth paths.',
    image: '/career_compass.png',
    link: 'https://carrer-compass-ruddy.vercel.app',
    github: 'https://github.com/aditya-5224',
    status: 'LIVE',
    techStack: ['Next.js', 'Node.js', 'MongoDB', 'Gemini API', 'Tailwind'],
    imgBg: '#111118',
    imgFit: 'object-cover',
  },
  {
    id: 2,
    title: 'Helping Bug',
    subtitle: 'AI Codebase Copilot',
    description:
      'An intelligent codebase copilot powered by FastAPI, Python, React, and the Gemini API for rapid code understanding, debugging, and developer assistance.',
    image: '/helping_bug.jpg',
    link: 'https://github.com/aditya-5224/Helping-Bug',
    github: 'https://github.com/aditya-5224/Helping-Bug',
    status: 'LIVE',
    techStack: ['Python', 'Gemini API', 'React', 'FastAPI'],
    imgBg: '#0b0c1a',
    imgFit: 'object-contain',
  },
];

/* ─────────────────────────── ICONS ─────────────────────────── */
const techIcons = {
  'Next.js': (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor">
      <path d="M11.572 0c-.176 0-.31.001-.358.007a19.76 19.76 0 0 1-.364.033C7.443.346 4.25 2.185 2.228 5.012a11.875 11.875 0 0 0-2.119 5.243c-.096.659-.108.854-.108 1.747s.012 1.089.108 1.748c.652 4.506 3.86 8.292 8.209 9.695.779.25 1.6.422 2.534.525.363.04 1.935.04 2.299 0 1.611-.178 2.977-.577 4.323-1.264.207-.106.247-.134.219-.158-.02-.013-.9-1.193-1.955-2.62l-1.919-2.592-2.404-3.558a338.739 338.739 0 0 0-2.422-3.556c-.009-.002-.018 1.579-.023 3.51-.007 3.38-.01 3.515-.052 3.595a.426.426 0 0 1-.206.214c-.075.037-.14.044-.495.044H7.81l-.108-.068a.438.438 0 0 1-.157-.171l-.05-.106.006-4.703.007-4.705.072-.092a.645.645 0 0 1 .174-.143c.096-.047.134-.051.54-.051.478 0 .558.018.682.154.035.038 1.337 1.999 2.895 4.361a10760.433 10760.433 0 0 0 4.735 7.17l1.9 2.879.096-.063a12.317 12.317 0 0 0 2.466-2.163 11.944 11.944 0 0 0 2.824-6.134c.096-.66.108-.854.108-1.748 0-.893-.012-1.088-.108-1.747-.652-4.506-3.859-8.292-8.208-9.695a12.597 12.597 0 0 0-2.499-.523A33.119 33.119 0 0 0 11.573 0zm4.069 7.217c.347 0 .408.005.486.047a.473.473 0 0 1 .237.277c.018.06.023 1.365.018 4.304l-.006 4.218-.744-1.14-.746-1.14v-3.066c0-1.982.01-3.097.023-3.15a.478.478 0 0 1 .233-.296c.096-.05.13-.054.5-.054z" />
    </svg>
  ),
  'Node.js': (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor">
      <path d="M11.998,24c-0.321,0-0.641-0.084-0.922-0.247l-2.936-1.737c-0.438-0.245-0.224-0.332-0.08-0.383c0.585-0.203,0.703-0.25,1.328-0.604c0.065-0.037,0.151-0.023,0.218,0.017l2.256,1.339c0.082,0.045,0.197,0.045,0.272,0l8.795-5.076c0.082-0.047,0.134-0.141,0.134-0.238V6.921c0-0.099-0.053-0.192-0.137-0.242l-8.791-5.072c-0.081-0.047-0.189-0.047-0.271,0L3.075,6.68C2.99,6.729,2.936,6.825,2.936,6.921v10.15c0,0.097,0.053,0.19,0.137,0.236l2.409,1.391c1.307,0.654,2.108-0.116,2.108-0.89V7.787c0-0.142,0.114-0.253,0.256-0.253h1.115c0.139,0,0.255,0.112,0.255,0.253v10.021c0,1.745-0.95,2.745-2.604,2.745c-0.508,0-0.909,0-2.026-0.551L2.28,18.675c-0.57-0.329-0.922-0.945-0.922-1.604V6.921c0-0.659,0.353-1.275,0.922-1.603l8.795-5.082c0.557-0.315,1.296-0.315,1.848,0l8.794,5.082c0.57,0.329,0.924,0.944,0.924,1.603v10.15c0,0.659-0.354,1.275-0.924,1.604l-8.794,5.078C12.643,23.916,12.324,24,11.998,24z" />
    </svg>
  ),
  MongoDB: (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor">
      <path d="M17.193 9.555c-1.264-5.58-4.252-7.414-4.573-8.115-.28-.394-.53-.954-.735-1.44-.036.495-.055.685-.523 1.184-.723.566-4.438 3.682-4.74 10.02-.282 5.912 4.27 9.435 4.888 9.884l.07.05A73.49 73.49 0 0 1 11.91 24h.481c.114-1.032.284-2.056.51-3.07.417-.296.604-.463.85-.693a11.342 11.342 0 0 0 3.639-8.464c.01-.814-.103-1.662-.197-2.218zm-5.336 8.195s0-8.291.275-8.29c.213 0 .49 10.695.49 10.695-.381-.045-.765-1.76-.765-2.405z" />
    </svg>
  ),
  'Gemini API': (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
    </svg>
  ),
  Tailwind: (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor">
      <path d="M12.001,4.8c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624C13.666,10.618,15.027,12,18.001,12c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624C16.337,6.182,14.976,4.8,12.001,4.8z M6.001,12c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624c1.177,1.194,2.538,2.576,5.512,2.576c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624C10.337,13.382,8.976,12,6.001,12z" />
    </svg>
  ),
  Python: (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor">
      <path d="M14.25.18l.9.2.73.26.59.3.45.32.34.34.25.34.16.33.1.3.04.26.02.2-.01.13V8.5l-.05.63-.13.55-.21.46-.26.38-.3.31-.33.25-.35.19-.35.14-.33.1-.3.07-.26.04-.21.02H8.77l-.69.05-.59.14-.5.22-.41.27-.33.32-.27.35-.2.36-.15.37-.1.35-.07.32-.04.27-.02.21v3.06H3.17l-.21-.03-.28-.07-.32-.12-.35-.18-.36-.26-.36-.36-.35-.46-.32-.59-.28-.73-.21-.88-.14-1.05L0 11.97l.06-1.22.16-1.04.24-.87.32-.71.36-.57.4-.44.42-.33.42-.24.4-.16.36-.1.32-.05.24-.01h.16l.06.01h8.16v-.83H6.18l-.01-2.75-.02-.37.05-.34.11-.31.17-.28.25-.26.31-.23.38-.2.44-.18.51-.15.58-.12.64-.1.71-.06.77-.04.84-.02 1.27.05zm-6.3 1.98l-.23.33-.08.41.08.41.23.34.33.22.41.09.41-.09.33-.22.23-.34.08-.41-.08-.41-.23-.33-.33-.22-.41-.09-.41.09zm13.09 3.95l.28.06.32.12.35.18.36.27.36.35.35.47.32.59.28.73.21.88.14 1.04.05 1.23-.06 1.23-.16 1.04-.24.86-.32.71-.36.57-.4.45-.42.33-.42.24-.4.16-.36.09-.32.05-.24.02-.16-.01h-8.22v.82h5.84l.01 2.76.02.36-.05.34-.11.31-.17.29-.25.25-.31.24-.38.2-.44.17-.51.15-.58.13-.64.09-.71.07-.77.04-.84.01-1.27-.04-1.07-.14-.9-.2-.73-.25-.59-.3-.45-.33-.34-.34-.25-.34-.16-.33-.1-.3-.04-.25-.02-.2.01-.13v-5.34l.05-.64.13-.54.21-.46.26-.38.3-.32.33-.24.35-.2.35-.14.33-.1.3-.06.26-.04.21-.02.13-.01h5.84l.69-.05.59-.14.5-.21.41-.28.33-.32.27-.35.2-.36.15-.36.1-.35.07-.32.04-.28.02-.21V6.07h2.09l.14.01zm-6.47 14.25l-.23.33-.08.41.08.41.23.33.33.23.41.08.41-.08.33-.23.23-.33.08-.41-.08-.41-.23-.33-.33-.23-.41-.08-.41.08z" />
    </svg>
  ),
  React: (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor">
      <path d="M14.23 12.004a2.236 2.236 0 0 1-2.235 2.236 2.236 2.236 0 0 1-2.236-2.236 2.236 2.236 0 0 1 2.235-2.236 2.236 2.236 0 0 1 2.236 2.236zm2.648-10.69c-1.346 0-3.107.96-4.888 2.622-1.78-1.653-3.542-2.602-4.887-2.602-.41 0-.783.093-1.106.278-1.375.793-1.683 3.264-.973 6.365C1.98 8.917 0 10.42 0 12.004c0 1.59 1.99 3.097 5.043 4.03-.704 3.113-.39 5.588.988 6.38.32.187.69.275 1.102.275 1.345 0 3.107-.96 4.888-2.624 1.78 1.654 3.542 2.603 4.887 2.603.41 0 .783-.09 1.106-.275 1.374-.792 1.683-3.263.973-6.365C22.02 15.096 24 13.59 24 12.004c0-1.59-1.99-3.097-5.043-4.032.704-3.11.39-5.587-.988-6.38a2.167 2.167 0 0 0-1.092-.278zm-.005 1.09c.376 0 .707.088.95.232.617.356.879 1.417.832 2.8-.005.207-.019.43-.043.652-.977-.243-2.043-.454-3.164-.618a25.45 25.45 0 0 0-1.774-2.65C14.512 2.588 15.43 2.093 16.873 2.093zm-7.756 0c1.448 0 2.371.503 3.163 1.422a25.45 25.45 0 0 0-1.774 2.65c-1.122.164-2.186.375-3.164.618-.024-.222-.039-.445-.043-.652-.047-1.383.215-2.444.832-2.8.243-.144.574-.232.95-.232zM12 9.39c.562 0 1.104.046 1.63.112.38.572.733 1.216 1.044 1.895.33.63.624 1.28.888 1.944-.265.664-.559 1.314-.888 1.944a24.474 24.474 0 0 1-1.044 1.895 24.42 24.42 0 0 1-3.26 0 24.474 24.474 0 0 1-1.044-1.895A24.474 24.474 0 0 1 8.44 13.45a24.474 24.474 0 0 1 .888-1.944A24.474 24.474 0 0 1 10.37 9.5c.534-.066 1.08-.11 1.63-.112z" />
    </svg>
  ),
  FastAPI: (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor">
      <path d="M12 0C5.375 0 0 5.375 0 12c0 6.627 5.375 12 12 12 6.626 0 12-5.373 12-12 0-6.625-5.373-12-12-12zm-.624 21.62v-7.227H7.19L13.203 2.38v7.228h4.029L11.376 21.62z" />
    </svg>
  ),
};

/* ─────────────────────── COMPONENT ────────────────────────── */
export default function Projects() {
  const [expandedProject, setExpandedProject] = useState(null);

  return (
    <section
      id="projects"
      className="w-full h-full overflow-y-auto py-20 px-6 md:px-20 pb-28 flex flex-col justify-start select-none relative"
      style={{
        background: 'linear-gradient(135deg, #fbf6ef 0%, #f4eadf 50%, #efe2d4 100%)',
      }}
    >
      {/* ════════════════ AMBIENT BACKGROUND ════════════════ */}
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

      {/* ════════════════ CONTENT ════════════════ */}
      <div className="max-w-5xl mx-auto w-full relative z-10">
        {/* Header */}
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: -24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="glass-light inline-block text-[10px] font-bold tracking-[0.25em] uppercase mb-3 px-4 py-1.5 rounded-full text-brand-red">
            My Work
          </span>

          <h2 className="text-4xl md:text-5xl font-serif text-gray-900 mt-2">
            Selected <span className="italic text-brand-gradient">Projects</span>
          </h2>

          <motion.div
            className="h-[2.5px] mx-auto mt-4 rounded-full"
            style={{ background: 'linear-gradient(90deg, #c59163, #d96b43)' }}
            initial={{ width: 0 }}
            whileInView={{ width: 56 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2 }}
          />
        </motion.div>

        {/* Projects Grid */}
        <div className="grid md:grid-cols-2 gap-8">
          {projectsList.map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.14, ease: [0.22, 1, 0.36, 1] }}
            >
              <TiltCard3D
                maxRotate={8}
                liftZ={16}
                onClick={() => setExpandedProject(project)}
                className="glass-elevated glass-specular shimmer-hover group flex flex-col overflow-hidden cursor-pointer h-full"
              >
                {/* LIVE Badge */}
                <div className="glass-light absolute top-4 right-4 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[10px] font-bold tracking-widest text-emerald-600">
                    {project.status}
                  </span>
                </div>

                {/* Project Image with depth hover */}
                <div
                  className="overflow-hidden relative z-10 h-52"
                  style={{ background: project.imgBg, transform: 'translateZ(18px)' }}
                >
                  <img
                    src={project.image}
                    alt={project.title}
                    className={`w-full h-full ${project.imgFit} transition-transform duration-500 ease-out group-hover:scale-105`}
                    loading="lazy"
                  />
                </div>

                {/* Body */}
                <div className="flex flex-col gap-3 p-6 relative z-10 flex-1">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 leading-tight group-hover:text-brand-red transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-sm font-semibold mt-0.5 text-brand-gradient">
                      {project.subtitle}
                    </p>
                  </div>

                  <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">
                    {project.description}
                  </p>

                  <div className="h-px bg-gray-900/6 my-1" />

                  <div className="flex flex-wrap gap-1.5">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-orange-500/8 text-gray-700 border border-orange-500/18 transition-transform duration-200 hover:scale-105"
                      >
                        {techIcons[tech] && <span className="text-brand-orange">{techIcons[tech]}</span>}
                        {tech}
                      </span>
                    ))}
                  </div>

                  {/* Quick Links */}
                  <div className="flex items-center gap-3 mt-auto pt-4" onClick={(e) => e.stopPropagation()}>
                    <MagneticButton
                      href={project.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-shimmer inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-[11px] font-bold text-white no-underline shadow-md"
                      style={{ background: 'linear-gradient(135deg, #d96b43, #c85a32)' }}
                    >
                      <span>Live Demo</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </MagneticButton>
                    <MagneticButton
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="glass-light inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-[11px] font-bold text-gray-700 hover:text-brand-red no-underline"
                    >
                      <Github className="w-3.5 h-3.5" />
                      <span>Source</span>
                    </MagneticButton>
                  </div>
                </div>
              </TiltCard3D>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ════════════════ EXPANSION MODAL ════════════════ */}
      <AnimatePresence>
        {expandedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setExpandedProject(null)}
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6 bg-gray-900/45 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-elevated glass-specular max-w-2xl w-full overflow-hidden relative"
            >
              <button
                type="button"
                onClick={() => setExpandedProject(null)}
                aria-label="Close project details"
                className="glass-light absolute top-4 right-4 z-20 w-9 h-9 rounded-full flex items-center justify-center text-gray-700 hover:text-brand-red cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="h-56 sm:h-64 w-full" style={{ background: expandedProject.imgBg }}>
                <img
                  src={expandedProject.image}
                  alt={expandedProject.title}
                  className={`w-full h-full ${expandedProject.imgFit}`}
                />
              </div>

              <div className="p-6 sm:p-8 flex flex-col gap-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-red">
                    {expandedProject.subtitle}
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-serif font-bold text-gray-900 mt-1">
                    {expandedProject.title}
                  </h3>
                </div>

                <p className="text-sm text-gray-600 leading-relaxed">
                  {expandedProject.description}
                </p>

                <div className="flex flex-wrap gap-2">
                  {expandedProject.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-orange-500/10 text-gray-700 border border-orange-500/20"
                    >
                      {techIcons[tech] && <span className="text-brand-orange">{techIcons[tech]}</span>}
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href={expandedProject.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-shimmer inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white no-underline shadow-md"
                    style={{ background: 'linear-gradient(135deg, #d96b43, #c85a32)' }}
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Visit Project
                  </a>
                  <a
                    href={expandedProject.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-light inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-gray-700 hover:text-brand-red no-underline"
                  >
                    <Github className="w-3.5 h-3.5" />
                    View on GitHub
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
