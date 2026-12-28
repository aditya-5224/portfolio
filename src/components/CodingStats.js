import React, { useMemo, useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  MapPin,
  GraduationCap,
  Github,
  Linkedin,
  Trophy,
  Flame,
  ExternalLink,
  Mail,
  Globe,
  FileText,
} from 'lucide-react';
import staticData from './statiData/staticData.json';
import { TiltCard3D, AnimatedNumber } from './ui/GlassUI.js';

/* ─────────────────────────────────────────────────────────────────
   PLATFORMS STATUS (LEFT PANEL)
   ───────────────────────────────────────────────────────────────── */
const SIDEBAR_PLATFORMS = [
  { key: 'leetcode', label: 'LeetCode', logo: 'L', url: 'https://leetcode.com/u/aditya-5224/' },
  { key: 'geeksforgeeks', label: 'GeeksForGeeks', logo: 'G', url: 'https://www.geeksforgeeks.org/profile/vegeta5224?tab=activity' },
  { key: 'codeforces', label: 'CodeForces', logo: 'C', url: 'https://codeforces.com/profile/yadi.tya5224' },
  { key: 'hackerrank', label: 'HackerRank', logo: 'H', url: 'https://www.hackerrank.com/profile/vegetaa' },
];

/* ─────────────────────────────────────────────────────────────────
   CIRCULAR PROGRESS GAUGE COMPONENT
   ───────────────────────────────────────────────────────────────── */
function CircularGauge({ size = 76, total, segments, centerText }) {
  const r = 31;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;
  const safeTotal = Math.max(Number(total) || 1, 1);
  let accumulatedPercent = 0;

  return (
    <div className="relative flex items-center justify-center flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="transform -rotate-90">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(17,24,39,0.07)" strokeWidth="5.5" />
        {segments.map((seg, idx) => {
          const val = Math.max(Number(seg.value) || 0, 0);
          const percent = Math.min(val / safeTotal, 1);
          const strokeLength = percent * circumference;
          const offset = circumference - strokeLength;
          const rotateOffset = accumulatedPercent * 360;
          accumulatedPercent += percent;

          return (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={seg.color}
              strokeWidth="5.5"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              transform={`rotate(${rotateOffset} ${cx} ${cy})`}
              strokeLinecap="round"
            />
          );
        })}
      </svg>
      <div className="absolute flex flex-col items-center justify-center select-none">
        <AnimatedNumber value={centerText} className="text-sm font-black text-gray-900 leading-none" />
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────
   HEXAGONAL BADGE COMPONENT
   ───────────────────────────────────────────────────────────────── */
function HexBadge({ badge }) {
  return (
    <div className="flex flex-col items-center gap-1.5 group cursor-pointer">
      <motion.div
        className="relative w-14 h-14 sm:w-16 sm:h-16"
        whileHover={{ scale: 1.12, rotate: 4 }}
        transition={{ type: 'spring', stiffness: 320, damping: 18 }}
      >
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-sm">
          <polygon
            points="50,3 93,25 93,75 50,97 7,75 7,25"
            fill={badge.color}
            opacity="0.16"
            stroke={badge.color}
            strokeWidth="2.5"
          />
          <polygon
            points="50,12 83,29 83,71 50,88 17,71 17,29"
            fill={badge.color}
            opacity="0.24"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">{badge.icon}</div>
      </motion.div>
      <span className="text-[9px] font-bold text-gray-500 uppercase tracking-wider text-center leading-tight max-w-[76px]">
        {badge.label}
      </span>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────
   STAT CARD COMPONENT (Zero-re-render 3D Tilt + Animated Counter)
   ───────────────────────────────────────────────────────────────── */
function StatCard({ label, value, icon: Icon, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      <TiltCard3D
        maxRotate={7}
        liftZ={10}
        className="glass-medium glass-specular shimmer-hover p-4 sm:p-5 flex flex-col justify-center items-center text-center h-[126px] relative overflow-hidden"
      >
        <p className="text-[9px] uppercase tracking-[2px] text-gray-400 font-bold relative z-10">{label}</p>
        <h2 className="text-3xl font-black text-gray-900 tracking-tight mt-2 relative z-10">
          <AnimatedNumber value={value} />
        </h2>
        <div className="absolute top-3.5 right-3.5 text-brand-red/35 z-10">
          <Icon className="w-4 h-4" />
        </div>
      </TiltCard3D>
    </motion.div>
  );
}

/* ─────────────────────────────────────────────────────────────────
   MAIN COMPONENT (Preserves exact live /api/codolio/stats contract)
   ───────────────────────────────────────────────────────────────── */
export default function CodingStats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAllTopics, setShowAllTopics] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function fetchStats() {
      try {
        setLoading(true);
        setError('');
        const res = await fetch('/api/codolio/stats', { cache: 'no-store' });
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error || 'Failed to load live Codolio stats');
        }

        const data = await res.json();
        if (mounted) setStats(data);
      } catch (err) {
        console.error('Failed to load live Codolio stats:', err);
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Failed to load live Codolio stats');
          setStats(null);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    fetchStats();
    const interval = setInterval(fetchStats, 60 * 1000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  const vm = useMemo(() => {
    if (!stats) return null;
    const codolio = stats.codolioStats || null;
    if (!codolio) return null;

    const profiles = stats.platformProfiles?.platformProfiles || [];
    const leetcode = profiles.find((p) => p?.platform === 'leetcode') || {};
    const codeforces = profiles.find((p) => p?.platform === 'codeforces') || {};

    return {
      personal: stats.personalInfo || null,
      codolio,
      leetcode,
      codeforces,
    };
  }, [stats]);

  if (loading) {
    return (
      <section
        id="coding-stats"
        className="w-full min-h-screen md:h-screen flex items-center justify-center font-sans relative"
        style={{ background: 'linear-gradient(135deg, #ffffff 0%, #f9fafb 100%)' }}
      >
        <div className="glass-medium px-10 py-8 text-center">
          <div className="w-10 h-10 border-2 border-brand-red/25 border-t-brand-red rounded-full mx-auto mb-4 animate-spin" />
          <p className="text-[10px] uppercase tracking-[4px] text-gray-400 font-bold">Loading live coding stats</p>
          <p className="mt-2.5 text-sm text-gray-600 font-medium">Fetching Codolio data from your live account.</p>
        </div>
      </section>
    );
  }

  if (error || !vm || !vm.personal) {
    return (
      <section
        id="coding-stats"
        className="w-full min-h-screen md:h-screen flex items-center justify-center font-sans"
        style={{ background: 'linear-gradient(135deg, #ffffff 0%, #f9fafb 100%)' }}
      >
        <div className="glass-medium max-w-md text-center px-8 py-8">
          <p className="text-[10px] uppercase tracking-[4px] text-gray-400 font-bold">Coding stats unavailable</p>
          <p className="mt-3 text-sm text-gray-600 font-medium">{error || 'Live Codolio stats could not be loaded.'}</p>
        </div>
      </section>
    );
  }

  const profilePicBase64 = staticData.profilePic || '';
  const avatarUrl = profilePicBase64
    ? `data:image/png;base64,${profilePicBase64}`
    : 'https://picsum.photos/seed/dev/800/1000';

  const maxTopicCount = Math.max(
    ...(vm.codolio.topicAnalysis || []).map((t) => Number(t.count) || 0),
    228
  );

  return (
    <section
      id="coding-stats"
      className="w-full h-full flex flex-col md:flex-row overflow-y-auto md:overflow-hidden font-sans select-none relative"
      style={{ background: 'linear-gradient(135deg, #fbf6ef 0%, #f4eadf 100%)' }}
    >
      {/* Subtle Ambient Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-subtle-grid" />
        <div
          className="animate-float-slow absolute top-[18%] right-[24%] w-72 h-72 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(255,82,82,0.08) 0%, transparent 70%)',
          }}
        />
      </div>

      {/* ════════════════════ LEFT SIDEBAR ════════════════════ */}
      <div
        className="w-full md:w-[30%] xl:w-[27%] text-white flex flex-col p-6 md:p-7 gap-5 justify-start relative overflow-hidden flex-shrink-0 md:h-full z-10"
        style={{ background: 'linear-gradient(135deg, #d96b43 0%, #c85a32 52%, #a84624 100%)' }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none opacity-[0.06]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, #fff 0, #fff 1px, transparent 0, transparent 50%)',
            backgroundSize: '20px 20px',
          }}
        />
        <div className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full border-[26px] border-white/10 pointer-events-none" />

        <div className="flex flex-col gap-5 relative z-10">
          {/* Profile Glass Card */}
          <div className="bg-white/14 backdrop-blur-md border border-white/20 rounded-2xl p-5 flex flex-col items-center text-center shadow-xl">
            <div className="relative w-20 h-20 rounded-full border-2 border-white/45 overflow-hidden flex-shrink-0 shadow-lg">
              <img
                src={avatarUrl}
                alt={vm.personal.name}
                className="w-full h-full object-cover object-top grayscale contrast-125"
                onError={(e) => {
                  e.currentTarget.src = 'https://picsum.photos/seed/dev/800/1000';
                }}
              />
            </div>

            <h3 className="text-xl font-bold font-serif italic text-white mt-3 leading-none">
              {vm.personal.name}
            </h3>
            <p className="text-white/75 text-xs mt-1">@{vm.personal.username}</p>

            <div className="flex gap-4 mt-4 text-white/80 border-t border-white/15 pt-4 w-full justify-center">
              <a href={`mailto:${staticData.personalInfo.email}`} className="hover:text-white hover:scale-110 transition-transform duration-200" aria-label="Email">
                <Mail className="w-4 h-4" />
              </a>
              <a href={staticData.personalInfo.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-white hover:scale-110 transition-transform duration-200" aria-label="LinkedIn">
                <Linkedin className="w-4 h-4" />
              </a>
              <a href={staticData.personalInfo.github} target="_blank" rel="noopener noreferrer" className="hover:text-white hover:scale-110 transition-transform duration-200" aria-label="GitHub">
                <Github className="w-4 h-4" />
              </a>
              <a href="https://codolio.com" target="_blank" rel="noopener noreferrer" className="hover:text-white hover:scale-110 transition-transform duration-200" aria-label="Codolio">
                <Globe className="w-4 h-4" />
              </a>
              <a href="#hero" className="hover:text-white hover:scale-110 transition-transform duration-200" aria-label="Resume">
                <FileText className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Location & Institution */}
          <div className="flex flex-col gap-2 text-xs text-white/85 px-1.5">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 opacity-80 flex-shrink-0" />
              <span>{vm.personal.location}</span>
            </div>
            <div className="flex items-start gap-2">
              <GraduationCap className="w-4 h-4 opacity-80 mt-0.5 flex-shrink-0" />
              <span className="leading-snug text-[11px]">{vm.personal.institution}</span>
            </div>
          </div>

          {/* Platform Links */}
          <div className="flex flex-col gap-2">
            <p className="text-[9px] uppercase tracking-[3px] text-white/65 font-bold mb-0.5">
              Problem Solving Stats
            </p>
            <div className="flex flex-col gap-1.5">
              {SIDEBAR_PLATFORMS.map((p) => (
                <a
                  key={p.key}
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between px-3.5 py-2.5 bg-white/12 border border-white/15 rounded-xl hover:bg-white/22 hover:border-white/35 hover:translate-x-1 transition-all duration-200 no-underline text-white"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-lg bg-white/18 flex items-center justify-center font-bold text-xs">
                      {p.logo}
                    </span>
                    <span className="text-xs font-bold">{p.label}</span>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 opacity-75" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ════════════════════ RIGHT DASHBOARD PANEL ════════════════════ */}
      <div className="flex-1 p-5 md:p-6 pb-24 md:pb-20 overflow-y-auto md:h-full flex flex-col gap-4 relative z-10">
        {/* TOP ROW */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Questions" value={vm.codolio.totalQuestions} icon={Trophy} delay={0} />
          <StatCard label="Total Active Days" value={vm.codolio.totalActiveDays} icon={Flame} delay={0.08} />
          <motion.div
            className="sm:col-span-2"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.14 }}
          >
            <TiltCard3D
              maxRotate={6}
              liftZ={10}
              className="glass-medium glass-specular shimmer-hover p-5 flex items-center justify-between h-[126px] relative overflow-hidden"
            >
              <div className="relative z-10">
                <p className="text-[9px] uppercase tracking-[2px] text-gray-400 font-bold">Total Contests</p>
                <h3 className="text-3xl font-black text-gray-900 mt-1">
                  <AnimatedNumber value={vm.codolio.totalContests} />
                </h3>
              </div>
              <div className="flex gap-5 sm:gap-8 text-xs select-none relative z-10">
                <div className="flex items-center gap-2 pr-5 sm:pr-8 border-r border-gray-200/70">
                  <span className="font-extrabold text-amber-500 text-lg">L</span>
                  <div>
                    <p className="text-gray-400 text-[9px] font-bold uppercase">LeetCode</p>
                    <p className="font-black text-gray-800">{vm.codolio.contestsBreakdown.leetcode}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-blue-500 text-lg">C</span>
                  <div>
                    <p className="text-gray-400 text-[9px] font-bold uppercase">CodeForces</p>
                    <p className="font-black text-gray-800">{vm.codolio.contestsBreakdown.codeforces}</p>
                  </div>
                </div>
              </div>
            </TiltCard3D>
          </motion.div>
        </div>

        {/* MIDDLE GRID */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 flex-1">
          <div className="xl:col-span-2 flex flex-col gap-4">
            {/* Rating Card */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.16 }}
            >
              <TiltCard3D
                maxRotate={5}
                liftZ={10}
                className="glass-medium glass-specular p-5 flex flex-col justify-between min-h-[172px] relative overflow-hidden"
              >
                <div className="flex justify-between items-start relative z-10 gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-[9px] uppercase tracking-[2px] text-gray-400 font-bold">Rating</p>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/10 text-emerald-600">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Live
                      </span>
                    </div>
                    <h3 className="text-3xl font-black text-gray-900 tracking-tight mt-1">
                      <AnimatedNumber value={vm.codolio.ratingHistory.rating} />
                    </h3>
                  </div>
                  <div className="text-right text-xs text-gray-400 leading-snug">
                    <p className="font-bold text-gray-700">{vm.codolio.ratingHistory.date}</p>
                    <p>{vm.codolio.ratingHistory.contest}</p>
                    <p>Rank: {vm.codolio.ratingHistory.rank}</p>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 text-xs relative z-10">
                  <div className="rounded-xl p-3.5 bg-white/55 border border-gray-200/60">
                    <p className="text-[9px] uppercase tracking-[2px] text-gray-400 font-bold">Current rating</p>
                    <p className="mt-1.5 text-2xl font-black text-gray-900">
                      <AnimatedNumber value={vm.codolio.ratingHistory.rating} />
                    </p>
                  </div>
                  <div className="rounded-xl p-3.5 bg-white/55 border border-gray-200/60">
                    <p className="text-[9px] uppercase tracking-[2px] text-gray-400 font-bold">LeetCode max</p>
                    <p className="mt-1.5 text-2xl font-black text-gray-900">
                      {vm.leetcode?.userStats?.maxRating ?? 'N/A'}
                    </p>
                  </div>
                </div>
              </TiltCard3D>
            </motion.div>

            {/* Awards + DSA Topic Analysis */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: 0.18 }}
              >
                <TiltCard3D
                  maxRotate={6}
                  liftZ={10}
                  className="glass-medium glass-specular p-5 flex flex-col justify-between min-h-[210px] h-full"
                >
                  <p className="text-[10px] uppercase tracking-[2px] text-gray-400 font-bold relative z-10">Awards</p>
                  <div className="flex justify-around items-center gap-2 mt-3 relative z-10 flex-wrap">
                    {vm.codolio.awards.map((b, idx) => (
                      <HexBadge
                        key={idx}
                        badge={{
                          id: `badge-${idx}`,
                          label: b.label,
                          color: b.color,
                          icon: <span className="text-base">{b.type === 'streak' ? '🔥' : '🏆'}</span>,
                        }}
                      />
                    ))}
                  </div>
                  <div className="text-[9px] text-gray-400 font-bold pt-2.5 text-center uppercase tracking-wider mt-3 border-t border-gray-200/60 relative z-10">
                    Verified Badges
                  </div>
                </TiltCard3D>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: 0.2 }}
              >
                <TiltCard3D
                  maxRotate={6}
                  liftZ={10}
                  className="glass-medium glass-specular p-5 flex flex-col justify-between min-h-[210px] h-full"
                >
                  <p className="text-[10px] uppercase tracking-[2px] text-gray-400 font-bold relative z-10">
                    DSA Topic Analysis
                  </p>
                  <div className="flex flex-col gap-2.5 mt-3 flex-1 overflow-y-auto max-h-[120px] pr-1 relative z-10">
                    {vm.codolio.topicAnalysis.slice(0, showAllTopics ? undefined : 4).map((topic, idx) => {
                      const ratio = Math.min((topic.count / maxTopicCount), 1);
                      return (
                        <div key={idx} className="flex flex-col gap-1">
                          <div className="flex justify-between items-center text-[10px] text-gray-500 font-bold">
                            <span>{topic.name}</span>
                            <span className="text-gray-800">{topic.count}</span>
                          </div>
                          <div className="w-full h-1.5 rounded-full overflow-hidden bg-gray-900/6">
                            <motion.div
                              className="h-full rounded-full origin-left"
                              initial={{ scaleX: 0 }}
                              whileInView={{ scaleX: ratio }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.75, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                              style={{ background: 'linear-gradient(90deg, #c59163, #d96b43)' }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAllTopics((v) => !v)}
                    className="text-[9px] text-brand-red hover:text-red-600 font-extrabold pt-2.5 text-center uppercase tracking-wider cursor-pointer mt-2 border-t border-gray-200/60 relative z-10"
                  >
                    {showAllTopics ? 'show less' : 'show more'}
                  </button>
                </TiltCard3D>
              </motion.div>
            </div>

            {/* Contest Rankings */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.22 }}
            >
              <TiltCard3D
                maxRotate={4}
                liftZ={8}
                className="glass-medium glass-specular p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 min-h-[92px]"
              >
                <p className="text-[10px] uppercase tracking-[2px] text-gray-400 font-bold relative z-10">
                  Contest Rankings
                </p>
                <div className="flex flex-wrap gap-6 sm:gap-10 text-xs select-none relative z-10">
                  <div className="flex items-center gap-3 sm:pr-8 sm:border-r border-gray-200/70">
                    <div>
                      <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">
                        LEETCODE
                      </h4>
                      <p className="text-[10px] text-gray-600 font-bold mt-1">
                        Rating: {vm.leetcode.userStats?.currentRating || 1584}{' '}
                        <span className="text-gray-400 font-normal">
                          (max: {vm.leetcode.userStats?.maxRating || 1599})
                        </span>
                      </p>
                    </div>
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center text-amber-500 font-black text-base bg-amber-500/10 border border-amber-500/20">
                      L
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div>
                      <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">
                        CODEFORCES
                      </h4>
                      <p className="text-[10px] font-extrabold text-gray-700 mt-0.5">
                        {vm.codeforces.userStats?.rank || 'Newbie'}
                      </p>
                      <p className="text-[10px] text-gray-600 font-bold">
                        Rating: {vm.codeforces.userStats?.currentRating || 867}{' '}
                        <span className="text-gray-400 font-normal">
                          (max: {vm.codeforces.userStats?.maxRating || 942})
                        </span>
                      </p>
                    </div>
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center text-blue-500 font-black text-base bg-blue-500/10 border border-blue-500/20">
                      C
                    </div>
                  </div>
                </div>
              </TiltCard3D>
            </motion.div>
          </div>

          {/* Right Column — Problems Solved */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.24 }}
            className="h-full"
          >
            <TiltCard3D
              maxRotate={6}
              liftZ={10}
              className="glass-elevated glass-specular p-5 flex flex-col gap-4 h-full"
            >
              <p className="text-[10px] uppercase tracking-[2px] text-gray-400 font-bold relative z-10">
                Problems Solved
              </p>
              <div className="flex flex-col gap-6 justify-center flex-1 relative z-10">
                <div className="flex items-center gap-4">
                  <CircularGauge
                    total={10}
                    centerText={vm.codolio.problemsSolved.fundamentals.value}
                    segments={[{ value: vm.codolio.problemsSolved.fundamentals.value, color: '#22c55e' }]}
                  />
                  <div>
                    <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Fundamentals</h4>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e]" />
                      <span className="text-[11px] text-gray-500 font-bold">
                        {vm.codolio.problemsSolved.fundamentals.label}{' '}
                        <strong className="text-gray-800">{vm.codolio.problemsSolved.fundamentals.value}</strong>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <CircularGauge
                    total={vm.codolio.problemsSolved.dsa.total}
                    centerText={vm.codolio.problemsSolved.dsa.total}
                    segments={[
                      { value: vm.codolio.problemsSolved.dsa.easy, color: '#22c55e' },
                      { value: vm.codolio.problemsSolved.dsa.medium, color: '#f59e0b' },
                      { value: vm.codolio.problemsSolved.dsa.hard, color: '#ef4444' },
                    ]}
                  />
                  <div className="flex-1">
                    <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider">DSA</h4>
                    <div className="grid grid-cols-3 gap-2 mt-1 text-[10px] text-gray-400 font-bold">
                      <div>
                        <p className="text-[#22c55e]">Easy</p>
                        <p className="text-gray-800 text-xs mt-0.5">{vm.codolio.problemsSolved.dsa.easy}</p>
                      </div>
                      <div>
                        <p className="text-[#f59e0b]">Medium</p>
                        <p className="text-gray-800 text-xs mt-0.5">{vm.codolio.problemsSolved.dsa.medium}</p>
                      </div>
                      <div>
                        <p className="text-[#ef4444]">Hard</p>
                        <p className="text-gray-800 text-xs mt-0.5">{vm.codolio.problemsSolved.dsa.hard}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <CircularGauge
                    total={100}
                    centerText={vm.codolio.problemsSolved.competitiveProgramming.value}
                    segments={[{ value: vm.codolio.problemsSolved.competitiveProgramming.value, color: '#f59e0b' }]}
                  />
                  <div>
                    <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Competitive Prog.</h4>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#f59e0b]" />
                      <span className="text-[11px] text-gray-500 font-bold">
                        {vm.codolio.problemsSolved.competitiveProgramming.label}{' '}
                        <strong className="text-gray-800">{vm.codolio.problemsSolved.competitiveProgramming.value}</strong>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </TiltCard3D>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
