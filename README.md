# Aditya Yadav - Portfolio Website

A modern, responsive portfolio website showcasing live coding statistics, projects, technical skills, education, certifications, and interactive contact features. Built with React, Vite, Tailwind CSS, Motion, and an Express/Serverless Codolio stats backend.

---

## ✨ Features

- **Full-Page Slide Navigation (`FullPageScroll`)**: Smooth vertical full-page section transitions with mouse wheel, touch swipe, inner-scroll boundary detection, and URL hash synchronization (`#coding-stats`, `#projects`, `#skills`, `#education`, `#certifications`, `#connect`).
- **Auto-Hiding Floating Navbar**: Glassmorphic bottom pill navigation bar that hides on scroll down, reveals on scroll up, and includes a quick-connect menu (Email & WhatsApp).
- **Live Coding Stats Dashboard (`CodingStats`)**: Fetches real-time Codolio profile metrics from `/api/codolio/stats` (auto-polling every 60 seconds) across LeetCode, Codeforces, GeeksforGeeks, and HackerRank, with 3D tilt cards, streaks, contest ratings, and activity heatmaps.
- **Interactive 3D UI & Animations**: Powered by `motion/react` and 3D perspective tilt cards, including a cursor-tracking interactive 3D Kitty in the `Connect` section.
- **Project Showcase**: Highlights featured projects (*Career Compass*, *Helping Bug*) with live links, GitHub repositories, status badges, and tech stack icons.
- **Data-Driven Content**: Portfolio details (personal info, skills, education, certifications, experience) are managed via `src/components/statiData/staticData.json`.
- **Multi-Environment Stats API**: Serves `/api/codolio/stats` seamlessly in Vite dev/preview (`vite.config.ts`), standalone Node/Express (`server.js`), and serverless deployments (`api/codolio/stats.js`), plus scheduled/manual static sync to `public/data/stats.json`.

---

## 🛠️ Tech Stack

### Frontend
- **React 19** & **React DOM 19**
- **Vite 6.2** (with custom `codolioLiveStatsPlugin` middleware)
- **Tailwind CSS 4** (`@tailwindcss/vite`)
- **Motion (`motion/react`)**: Smooth animations, spring physics, and interactive transitions
- **Lucide React**: Iconography

### Backend & Automation
- **Express 4**: Production static server and `/api/codolio/stats` endpoint
- **Axios**: Codolio API client
- **node-cron**: Automated midnight UTC/configured-timezone stats synchronization
- **dotenv**: Environment variable management
- **Vercel Serverless Handler** (`api/codolio/stats.js`)

---

## 📁 Project Structure

```
portfolio/
├── api/
│   └── codolio/
│       └── stats.js               # Serverless handler for /api/codolio/stats
├── public/
│   ├── data/
│   │   └── stats.json             # Synced Codolio stats snapshot
│   └── *.png / *.jpg              # Project thumbnails, logos, and illustrations
├── scripts/
│   ├── codolio-service.js         # Codolio API client & response transformer
│   ├── cron-sync.js               # Daily midnight cron scheduler (node-cron)
│   ├── prebuild-sync.js           # Pre-build stats sync helper
│   └── sync-stats.js              # Manual sync script -> public/data/stats.json
├── src/
│   ├── components/
│   │   ├── statiData/
│   │   │   └── staticData.json    # Portfolio content (personalInfo, skills, education, etc.)
│   │   ├── Certifications.js      # Certifications section
│   │   ├── CodingStats.js         # Live Codolio coding stats dashboard
│   │   ├── Connect.js             # Contact section with interactive 3D kitty
│   │   ├── Education.js           # Education details section
│   │   ├── Experience.js          # Experience section (optional, currently commented in App.js)
│   │   ├── FullPageScroll.jsx     # Full-page vertical slide container & hash sync
│   │   ├── Hero.js                # Hero/banner section
│   │   ├── Navbar.js              # Floating auto-hide bottom navigation bar
│   │   ├── Projects.js            # Projects showcase with tech stack badges
│   │   └── Skills.js              # Categorized technical skills section
│   ├── App.js                     # Root application & section composition
│   ├── index.css                  # Global styles & Tailwind CSS setup
│   └── main.js                    # React entry point
├── .env                           # Local environment variables (e.g., CODOLIO_TOKEN)
├── index.html                     # HTML entry point
├── metadata.json                  # Project metadata
├── package.json                   # Dependencies and npm scripts
├── server.js                      # Express server for dist/ and /api/codolio/stats
├── tailwind.config.js             # Tailwind CSS configuration
├── tsconfig.json                  # TypeScript/JSX compiler configuration
├── vite.config.ts                 # Vite configuration + live Codolio middleware
└── README.md                      # Project documentation
```

---

## 🧩 Component & Architecture Overview

| Component / Module | Purpose |
|---|---|
| `src/App.js` | Loads `staticData.json` and composes `Navbar` and `FullPageScroll` sections (`Hero`, `CodingStats`, `Projects`, `Skills`, `Education`, `Certifications`, `Connect`). |
| `src/components/FullPageScroll.jsx` | Handles full-screen slide transitions, wheel/touch boundary detection, and `#hash` navigation. |
| `src/components/Navbar.js` | Bottom-centered floating navbar with auto-hide on scroll and quick Email/WhatsApp links. |
| `src/components/Hero.js` | Personal introduction, resume/profile picture support, and social links. |
| `src/components/CodingStats.js` | Polls `/api/codolio/stats` every 60s and renders platform stats, streaks, ratings, and heatmaps. |
| `src/components/Projects.js` | Displays featured projects with 3D/hover interactions, status badges, and tech stack icons. |
| `src/components/Skills.js` | Renders categorized technical skills from `staticData.json`. |
| `src/components/Education.js` | Displays degree, institution, and graduation timeline. |
| `src/components/Certifications.js` | Showcases certifications and issuing organizations. |
| `src/components/Connect.js` | Contact section featuring a 3D tilt card and an interactive cursor-tracking 3D Kitty. |
| `scripts/codolio-service.js` | Fetches and normalizes Codolio user & platform profile data into the frontend schema. |

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v18 or higher recommended)
- npm

### Steps

1. **Navigate to the project directory**:
   ```bash
   cd portfolio
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables**:
   Create or update `.env` in the project root:
   ```env
   CODOLIO_TOKEN=your_codolio_bearer_token
   PORT=3001
   CRON_TIMEZONE=UTC
   ```

4. **Start the development server**:
   ```bash
   npm run dev
   ```
   The app runs on `http://localhost:3000` with `/api/codolio/stats` served by Vite middleware.

5. **Build for production**:
   ```bash
   npm run build
   ```

6. **Run the production Express server**:
   ```bash
   npm run start
   ```
   Serves the built `dist/` bundle and the live `/api/codolio/stats` endpoint on `http://localhost:3001` (or `PORT`).

---

## 📦 Available Scripts

```bash
# Start Vite development server (port 3000) with live Codolio middleware
npm run dev

# Build production bundle into dist/
npm run build

# Start Express production server (serves dist/ + /api/codolio/stats)
npm run start

# Preview production build with Vite
npm run preview

# Remove dist/ build artifacts
npm run clean

# Type-check with TypeScript
npm run lint

# Manually sync Codolio stats to public/data/stats.json
npm run sync:stats

# Start the daily midnight Codolio sync cron runner
npm run sync:stats:cron
```

---

## 📊 Codolio Stats Architecture & Sync

The portfolio supports both **live API fetching** and **static snapshot syncing**:

1. **Live Endpoint (`/api/codolio/stats`)**:
   - **Dev / Preview**: Handled by `codolioLiveStatsPlugin` in `vite.config.ts`.
   - **Node / Express**: Handled by `server.js`.
   - **Serverless (Vercel)**: Handled by `api/codolio/stats.js` with `Cache-Control: s-maxage=60, stale-while-revalidate=300`.
   - All three share `fetchCodolioStats` from `scripts/codolio-service.js`.

2. **Static Snapshot Sync (`public/data/stats.json`)**:
   - **Manual**: Run `npm run sync:stats` (`scripts/sync-stats.js`).
   - **Scheduled**: Run `npm run sync:stats:cron` (`scripts/cron-sync.js`) to sync daily at `0 0 * * *` (configurable via `CRON_TIMEZONE`).
   - **Pre-build**: `scripts/prebuild-sync.js` can sync stats before builds when `CODOLIO_TOKEN` is set.

---

## 📝 Updating Portfolio Content

Static content is stored in **`src/components/statiData/staticData.json`**. Update `personalInfo`, `experience`, `education`, `certifications`, or `skills` and save—Vite HMR will reload changes automatically in development.

Featured projects are configured in **`src/components/Projects.js`**.

---

## 🌍 Deployment

1. **Build the project**:
   ```bash
   npm run build
   ```
2. **Deploy**:
   - **Vercel**: Deploy directly—`api/codolio/stats.js` is automatically exposed as `/api/codolio/stats` (set `CODOLIO_TOKEN` in project environment variables).
   - **Node Hosting**: Run `npm run build` and `npm run start` (`server.js`).

---

## 📞 Contact & Links

- **Email**: yad.tya5224@gmail.com
- **Phone**: 7068731914
- **LinkedIn**: [linkedin.com/in/aditya-yadav-10a16737a](https://linkedin.com/in/aditya-yadav-10a16737a)
- **GitHub**: [github.com/aditya-5224](https://github.com/aditya-5224)
