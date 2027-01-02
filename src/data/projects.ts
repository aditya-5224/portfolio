export type ProjectPreviewKind =
  | 'career-compass'
  | 'helping-bug'
  | 'e-raktkosh'
  | 'resume-tailor';

export interface ProjectCaseStudy {
  year: string;
  role: string;
  overview: string;
  highlights: string[];
  architecture: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  shortSubtitle: string;
  description: string;
  tags: string[];
  previewKind: ProjectPreviewKind;
  screenshot?: string;
  liveUrl?: string;
  githubUrl?: string;
  caseStudy: ProjectCaseStudy;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'career-compass',
    title: 'CareerCompass',
    subtitle: 'AI Career Guidance & Resume Platform',
    shortSubtitle: 'AI Career Guidance · Full-Stack',
    description:
      'Full-stack platform combining resume parsing, roadmap generation, and Gemini-powered tailoring.',
    tags: ['Firebase', 'MongoDB', 'Gemini API'],
    previewKind: 'career-compass',
    screenshot: '/career_compass.png',
    liveUrl: 'https://carrer-compass-ruddy.vercel.app',
    githubUrl: 'https://github.com/aditya-5224',
    caseStudy: {
      year: '2026',
      role: 'Full-Stack & AI Engineer',
      overview:
        'CareerCompass guides students and early-career engineers from raw resumes to personalized role roadmaps. It parses PDF resumes into structured profiles, scores skill gaps against target roles, and generates tailored guidance with the Gemini API.',
      highlights: [
        'Structured resume parsing pipeline extracting skills, projects, and education into MongoDB documents.',
        'Gemini-powered roadmap generator creating week-by-week learning milestones tuned to target job descriptions.',
        'Firebase authentication synced with role-based career dashboards and saved analysis history.',
      ],
      architecture: 'React client · Firebase Auth · Node.js API · MongoDB Atlas · Gemini API',
    },
  },
  {
    id: 'helping-bug',
    title: 'Helping Bug',
    subtitle: 'RAG & LLM Code Analysis Engine',
    shortSubtitle: 'RAG Code Analysis · LLM Engine',
    description:
      'Repository-level assistant that traces execution across files and cites exact line numbers.',
    tags: ['Python', 'RAG', 'ChromaDB', 'FastAPI'],
    previewKind: 'helping-bug',
    screenshot: '/helping_bug.jpg',
    liveUrl: 'https://github.com/aditya-5224/Helping-Bug',
    githubUrl: 'https://github.com/aditya-5224/Helping-Bug',
    caseStudy: {
      year: '2026',
      role: 'Backend & AI Systems',
      overview:
        'Helping Bug indexes entire codebases into semantic vector chunks so developers can ask cross-file debugging questions and receive grounded answers with exact file paths and line references.',
      highlights: [
        'AST-aware chunking pipeline storing function signatures and context windows in ChromaDB.',
        'Hybrid retrieval combining semantic similarity with symbol matching to trace call graphs across files.',
        'Low-latency FastAPI service streaming structured debugging explanations and cited line spans.',
      ],
      architecture: 'FastAPI · Python AST Indexer · ChromaDB Vector Store · RAG Retrieval Pipeline',
    },
  },
  {
    id: 'e-raktkosh',
    title: 'E-Raktkosh',
    subtitle: 'Rare Blood Bank Inventory & Tracking',
    shortSubtitle: 'Blood Bank Tracking · Full-Stack',
    description:
      'Emergency healthcare inventory module for real-time rare blood unit tracking and coordination.',
    tags: ['Next.js', 'TypeScript', 'MongoDB'],
    previewKind: 'e-raktkosh',
    liveUrl: 'https://e-raktkosh.vercel.app/',
    githubUrl: 'https://github.com/aditya-5224/E-Raktkosh',
    caseStudy: {
      year: '2025',
      role: 'Full-Stack Developer',
      overview:
        'E-Raktkosh streamlines urgent blood bank discovery and rare-unit inventory tracking, giving hospitals and coordinators an instant view of stock availability across nearby centers.',
      highlights: [
        'Real-time inventory ledger indexing blood groups, expiry windows, and verified center locations.',
        'Type-safe Next.js & TypeScript workflows for urgent request routing and donor availability updates.',
        'MongoDB aggregation queries enabling rapid compatibility filtering during emergency requests.',
      ],
      architecture: 'Next.js · TypeScript · REST API Routes · MongoDB Aggregation Engine',
    },
  },
  {
    id: 'resume-tailor',
    title: 'ResumeTailor',
    subtitle: 'ATS-Friendly AI Resume Builder',
    shortSubtitle: 'ATS Resume Builder · Gemini API',
    description:
      'Tailors resumes directly to job descriptions with clean, ATS-optimized formatting.',
    tags: ['Next.js', 'TypeScript', 'Gemini API'],
    previewKind: 'resume-tailor',
    liveUrl: 'https://github.com/aditya-5224',
    githubUrl: 'https://github.com/aditya-5224',
    caseStudy: {
      year: '2026',
      role: 'Creator & Full-Stack Engineer',
      overview:
        'ResumeTailor aligns candidate experience directly to any job description without losing authenticity, surfacing keyword gaps and rewriting bullets into crisp, ATS-safe layouts.',
      highlights: [
        'Side-by-side job description matcher highlighting missing technical keywords and phrasing.',
        'Controlled Gemini API prompt pipeline that strengthens action verbs while preserving factual history.',
        'Single-column, clean print-ready export layout built to pass automated applicant tracking parsers.',
      ],
      architecture: 'Next.js App Router · TypeScript · Gemini API Structured Output · Print CSS Engine',
    },
  },
];
