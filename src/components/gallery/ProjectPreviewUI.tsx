import React from 'react';
import { ProjectPreviewKind } from '../../data/projects';

interface ProjectPreviewUIProps {
  kind: ProjectPreviewKind;
  compact?: boolean;
}

/** Crisp sunlit cream & terracotta minimalist UI preview window matching the gallery aesthetic */
export const ProjectPreviewUI: React.FC<ProjectPreviewUIProps> = ({ kind, compact = false }) => {
  return (
    <div
      className="relative w-full h-full overflow-hidden rounded-[8px] flex flex-col"
      style={{
        background: 'linear-gradient(180deg, #FBF7F1 0%, #F4ECE1 100%)',
        border: '1px solid rgba(169, 134, 96, 0.22)',
        boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.85)',
      }}
      aria-hidden="true"
    >
      {/* Subtle window chrome bar */}
      <div
        className="flex items-center justify-between px-2.5 flex-none"
        style={{
          height: compact ? '20px' : '18px',
          background: '#F6EFE6',
          borderBottom: '1px solid rgba(169, 134, 96, 0.16)',
        }}
      >
        <div className="flex items-center gap-1">
          <span className="w-[5px] h-[5px] rounded-full bg-[#C4704D]/75" />
          <span className="w-[5px] h-[5px] rounded-full bg-[#D8B48A]/85" />
          <span className="w-[5px] h-[5px] rounded-full bg-[#C9C0B5]" />
        </div>
        <div
          className="h-[7px] rounded-full"
          style={{
            width: '44%',
            background: '#EAE0D2',
          }}
        />
        <div className="flex items-center gap-1">
          <span className="w-2 h-[5px] rounded-sm bg-[#DFD2C2]" />
        </div>
      </div>

      {/* Body tailored per project */}
      <div className="flex-1 min-h-0 flex p-2 gap-2">
        {kind === 'career-compass' && (
          <>
            {/* Minimal sidebar */}
            <div
              className="hidden sm:flex flex-col gap-1.5 flex-none pr-2"
              style={{
                width: '21%',
                borderRight: '1px solid rgba(169, 134, 96, 0.14)',
              }}
            >
              <div className="flex items-center gap-1 mb-0.5">
                <span className="w-2 h-2 rounded-full bg-[#C4704D]" />
                <span className="h-[5px] flex-1 rounded-full bg-[#2D211A]/65" />
              </div>
              {[0.92, 0.72, 0.84, 0.64, 0.76].map((w, i) => (
                <div
                  key={i}
                  className="h-[4px] rounded-full"
                  style={{
                    width: `${w * 100}%`,
                    background: i === 0 ? 'rgba(196, 112, 77, 0.42)' : 'rgba(126, 108, 94, 0.22)',
                  }}
                />
              ))}
            </div>

            {/* Main dashboard panel matching reference */}
            <div className="flex-1 min-w-0 flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[7px] font-semibold tracking-tight text-[#2D211A]/85 truncate">
                  CareerCompass Overview
                </span>
                <span
                  className="text-[6px] font-semibold px-1.5 py-[1px] rounded-full text-white flex-none"
                  style={{ background: '#C4704D' }}
                >
                  Synced
                </span>
              </div>

              {/* Gauge cards row */}
              <div className="grid grid-cols-3 gap-1.5 flex-none">
                {[
                  { label: 'Match', pct: 86, dash: '46 60' },
                  { label: 'ATS', pct: 92, dash: '50 60' },
                  { label: 'Skills', pct: 78, dash: '41 60' },
                ].map((g) => (
                  <div
                    key={g.label}
                    className="rounded-[5px] p-1 flex flex-col items-center justify-center"
                    style={{
                      background: '#FFFDF9',
                      border: '1px solid rgba(169, 134, 96, 0.16)',
                    }}
                  >
                    <svg viewBox="0 0 36 22" className="w-full max-w-[34px] h-[18px]">
                      <path
                        d="M 4 20 A 14 14 0 0 1 32 20"
                        fill="none"
                        stroke="#EBDDCF"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 4 20 A 14 14 0 0 1 32 20"
                        fill="none"
                        stroke="#C4704D"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                        strokeDasharray="44"
                        strokeDashoffset={44 - (44 * g.pct) / 100}
                      />
                    </svg>
                    <span className="text-[6.5px] font-bold text-[#2D211A] leading-none -mt-1 tabular-nums">
                      {g.pct}
                    </span>
                    <span className="text-[5px] text-[#7E6C5E] leading-tight mt-[1px]">{g.label}</span>
                  </div>
                ))}
              </div>

              {/* Bottom roadmap + chart split */}
              <div className="flex-1 min-h-0 grid grid-cols-5 gap-1.5">
                <div
                  className="col-span-3 rounded-[5px] p-1.5 flex flex-col justify-between"
                  style={{
                    background: '#FFFDF9',
                    border: '1px solid rgba(169, 134, 96, 0.16)',
                  }}
                >
                  <span className="text-[5.5px] font-semibold text-[#7E6C5E]">Roadmap Progress</span>
                  <div className="flex flex-col gap-1">
                    {[
                      { w: '88%', c: '#C4704D' },
                      { w: '64%', c: '#D6A46D' },
                      { w: '46%', c: '#DFD2C2' },
                    ].map((bar, idx) => (
                      <div key={idx} className="flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#C4704D]/65 flex-none" />
                        <div className="flex-1 h-[4px] rounded-full bg-[#EFE5D8] overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: bar.w, background: bar.c }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div
                  className="col-span-2 rounded-[5px] p-1 flex flex-col justify-between overflow-hidden"
                  style={{
                    background: '#FFFDF9',
                    border: '1px solid rgba(169, 134, 96, 0.16)',
                  }}
                >
                  <span className="text-[5.5px] font-semibold text-[#7E6C5E]">Readiness</span>
                  <svg viewBox="0 0 80 34" className="w-full h-full max-h-[30px]" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="ccArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#C4704D" stopOpacity="0.34" />
                        <stop offset="100%" stopColor="#C4704D" stopOpacity="0.02" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0 28 L16 20 L32 23 L48 12 L64 15 L80 6 L80 34 L0 34 Z"
                      fill="url(#ccArea)"
                    />
                    <path
                      d="M0 28 L16 20 L32 23 L48 12 L64 15 L80 6"
                      fill="none"
                      stroke="#C4704D"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </>
        )}

        {kind === 'helping-bug' && (
          <div className="flex-1 min-w-0 flex gap-1.5">
            {/* File tree column */}
            <div
              className="w-[26%] rounded-[5px] p-1.5 flex flex-col gap-1"
              style={{
                background: '#FBF6EE',
                border: '1px solid rgba(169, 134, 96, 0.16)',
              }}
            >
              <span className="text-[5.5px] font-semibold text-[#7E6C5E]">Repository</span>
              {['src/rag', 'indexer.py', 'graph.py', 'api.py', 'tests/'].map((f, i) => (
                <div
                  key={f}
                  className="text-[5.5px] px-1 py-[2px] rounded truncate font-mono"
                  style={{
                    background: i === 2 ? 'rgba(196, 112, 77, 0.16)' : 'transparent',
                    color: i === 2 ? '#9E4C2C' : '#6E5D50',
                  }}
                >
                  {f}
                </div>
              ))}
            </div>

            {/* Code citation & trace view */}
            <div className="flex-1 min-w-0 flex flex-col gap-1.5">
              <div
                className="flex-1 rounded-[5px] p-1.5 font-mono text-[5.5px] leading-[1.55] flex flex-col justify-center overflow-hidden"
                style={{
                  background: '#FFFDF9',
                  border: '1px solid rgba(169, 134, 96, 0.16)',
                  color: '#4A3C31',
                }}
              >
                <div className="flex gap-1.5">
                  <span className="text-[#B3A191] tabular-nums">41</span>
                  <span>def trace_calls(node, idx):</span>
                </div>
                <div
                  className="flex gap-1.5 rounded px-0.5 -mx-0.5"
                  style={{ background: 'rgba(196, 112, 77, 0.14)', color: '#8C3F21' }}
                >
                  <span className="text-[#C4704D] tabular-nums">42</span>
                  <span>  chunks = chroma.query(sym)</span>
                </div>
                <div className="flex gap-1.5">
                  <span className="text-[#B3A191] tabular-nums">43</span>
                  <span>  return cite_lines(chunks)</span>
                </div>
              </div>
              <div
                className="rounded-[5px] px-1.5 py-1 flex items-center justify-between"
                style={{
                  background: '#F4EAE0',
                  border: '1px solid rgba(169, 134, 96, 0.18)',
                }}
              >
                <span className="text-[5.5px] font-medium text-[#2D211A]">Cited: graph.py · L42–48</span>
                <span className="text-[5px] font-semibold text-[#C4704D]">ChromaDB</span>
              </div>
            </div>
          </div>
        )}

        {kind === 'e-raktkosh' && (
          <div className="flex-1 min-w-0 flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[6.5px] font-semibold text-[#2D211A]">Live Blood Inventory</span>
              <span className="text-[5.5px] font-medium text-[#C4704D]">4 Centers</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5 flex-none">
              {[
                { grp: 'O-', units: '12', warn: true },
                { grp: 'AB-', units: '07', warn: true },
                { grp: 'A+', units: '38', warn: false },
                { grp: 'B+', units: '29', warn: false },
              ].map((b) => (
                <div
                  key={b.grp}
                  className="rounded-[5px] py-1.5 px-1 flex flex-col items-center"
                  style={{
                    background: '#FFFDF9',
                    border: b.warn
                      ? '1px solid rgba(196, 112, 77, 0.42)'
                      : '1px solid rgba(169, 134, 96, 0.16)',
                  }}
                >
                  <span className="text-[7px] font-bold text-[#2D211A] leading-none">{b.grp}</span>
                  <span
                    className="text-[9px] font-bold leading-tight mt-0.5 tabular-nums"
                    style={{ color: b.warn ? '#C4704D' : '#4E6B4F' }}
                  >
                    {b.units}
                  </span>
                  <span className="text-[4.5px] text-[#7E6C5E]">units</span>
                </div>
              ))}
            </div>
            <div
              className="flex-1 min-h-0 rounded-[5px] p-1.5 flex flex-col justify-around"
              style={{
                background: '#FFFDF9',
                border: '1px solid rgba(169, 134, 96, 0.16)',
              }}
            >
              {[
                { name: 'Central Medical Bank', qty: '18 units', pct: '82%' },
                { name: 'District Care Center', qty: '09 units', pct: '44%' },
              ].map((row) => (
                <div key={row.name} className="flex items-center gap-2">
                  <span className="text-[5.5px] font-medium text-[#2D211A] w-[48%] truncate">
                    {row.name}
                  </span>
                  <div className="flex-1 h-[4px] rounded-full bg-[#EFE5D8] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: row.pct, background: '#C4704D' }}
                    />
                  </div>
                  <span className="text-[5px] text-[#7E6C5E] tabular-nums flex-none">{row.qty}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {kind === 'resume-tailor' && (
          <div className="flex-1 min-w-0 grid grid-cols-2 gap-1.5">
            {/* Resume sheet */}
            <div
              className="rounded-[5px] p-1.5 flex flex-col gap-1"
              style={{
                background: '#FFFDF9',
                border: '1px solid rgba(169, 134, 96, 0.18)',
              }}
            >
              <div className="h-[5px] w-3/4 rounded-full bg-[#2D211A]/80" />
              <div className="h-[3.5px] w-1/2 rounded-full bg-[#C4704D]/75 mb-0.5" />
              <div className="h-[1px] w-full bg-[#E5D7C6]" />
              {[0.95, 0.84, 0.9, 0.62, 0.88, 0.72].map((w, i) => (
                <div
                  key={i}
                  className="h-[3.5px] rounded-full"
                  style={{
                    width: `${w * 100}%`,
                    background: i === 2 ? 'rgba(196, 112, 77, 0.35)' : 'rgba(126, 108, 94, 0.24)',
                  }}
                />
              ))}
            </div>

            {/* JD alignment meter */}
            <div
              className="rounded-[5px] p-1.5 flex flex-col justify-between"
              style={{
                background: '#FBF5EC',
                border: '1px solid rgba(169, 134, 96, 0.16)',
              }}
            >
              <div className="flex items-center justify-between">
                <span className="text-[5.5px] font-semibold text-[#7E6C5E]">ATS Match</span>
                <span className="text-[7px] font-bold text-[#C4704D] tabular-nums">94%</span>
              </div>
              <div className="h-[5px] w-full rounded-full bg-[#E9DAC9] overflow-hidden">
                <div className="h-full rounded-full bg-[#C4704D]" style={{ width: '94%' }} />
              </div>
              <div className="flex flex-wrap gap-1 mt-0.5">
                {['TypeScript', 'Next.js', 'REST'].map((kw) => (
                  <span
                    key={kw}
                    className="text-[5px] px-1 py-[1px] rounded bg-[#EFE3D3] text-[#4E3E32]"
                  >
                    {kw}
                  </span>
                ))}
              </div>
              <span className="text-[5px] font-medium text-[#7E6C5E]">Clean 1-col PDF ready</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
