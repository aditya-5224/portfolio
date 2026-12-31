export type ProjectCategory = 'AI / GenAI' | 'Full-Stack' | 'Systems';

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  status: 'LIVE' | 'WIP' | 'ARCHIVED';
  description: string;
  techStack: string[];
  screenshot: string;
  liveUrl?: string;
  sourceUrl?: string;
  ambientTint?: string;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'career-compass',
    title: 'Career Compass',
    subtitle: 'AI Career Engineering Platform',
    category: 'AI / GenAI',
    status: 'LIVE',
    description:
      'An AI-powered career guidance and engineering platform built with Next.js, Node.js, MongoDB, and the Gemini API to help learners map skills and growth paths.',
    techStack: ['Next.js', 'Node.js', 'MongoDB', 'Gemini API', 'Tailwind'],
    screenshot: '/career_compass.png',
    liveUrl: 'https://carrer-compass-ruddy.vercel.app',
    sourceUrl: 'https://github.com/aditya-5224',
    ambientTint: '#FFE2B8',
  },
  {
    id: 'helping-bug',
    title: 'Helping Bug',
    subtitle: 'AI Codebase Copilot',
    category: 'AI / GenAI',
    status: 'LIVE',
    description:
      'An intelligent codebase copilot powered by FastAPI, Python, React, and the Gemini API for rapid code understanding, debugging, and developer assistance.',
    techStack: ['Python', 'Gemini API', 'React', 'FastAPI'],
    screenshot: '/helping_bug.jpg',
    liveUrl: 'https://github.com/aditya-5224/Helping-Bug',
    sourceUrl: 'https://github.com/aditya-5224/Helping-Bug',
    ambientTint: '#F5DFC6',
  },
  {
    id: 'brahmastra',
    title: 'Project Brahmastra',
    subtitle: 'Multi-Agent AI Platform',
    category: 'AI / GenAI',
    status: 'LIVE',
    description:
      'A multi-agent AI platform coordinating specialized intelligent workflows for research, reasoning, and automated task execution.',
    techStack: ['React', 'Python', 'FastAPI', 'AI Agents'],
    screenshot: '/projects/brahmastra.png',
    liveUrl: 'https://brahmastra-liart.vercel.app/',
    sourceUrl: 'https://github.com/aditya-5224/Brahmastra',
    ambientTint: '#FFDAB5',
  },
  {
    id: 'e-raktkosh',
    title: 'E-Raktkosh',
    subtitle: 'Blood Bank Management Platform',
    category: 'Full-Stack',
    status: 'LIVE',
    description:
      'A real-time blood bank discovery and donor coordination platform streamlining emergency inventory lookup and availability tracking.',
    techStack: ['React', 'Node.js', 'Express', 'MongoDB'],
    screenshot: '/projects/e-raktkosh.png',
    liveUrl: 'https://e-raktkosh.vercel.app/',
    sourceUrl: 'https://github.com/aditya-5224/E-Raktkosh',
    ambientTint: '#F8D8C8',
  },
];
