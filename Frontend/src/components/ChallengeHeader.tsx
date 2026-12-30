import { Trophy } from 'lucide-react'
import { motion } from 'framer-motion'
import type { Difficulty } from '../types/challenge'

interface ChallengeHeaderProps {
  title: string
  description: string
  difficulty: Difficulty
  points: number
}

const DIFFICULTY_STYLES: Record<
  Difficulty,
  { badge: string; bars: number; barColor: string }
> = {
  Easy: {
    badge:
      'bg-emerald-500/20 text-emerald-300 border-emerald-400/35 shadow-[0_0_14px_rgba(16,185,129,0.25)]',
    bars: 1,
    barColor: 'bg-emerald-400',
  },
  Medium: {
    badge:
      'bg-amber-500/20 text-amber-300 border-amber-400/35 shadow-[0_0_14px_rgba(245,158,11,0.25)]',
    bars: 2,
    barColor: 'bg-amber-400',
  },
  Hard: {
    badge:
      'bg-rose-500/20 text-rose-300 border-rose-400/35 shadow-[0_0_14px_rgba(244,63,94,0.25)]',
    bars: 3,
    barColor: 'bg-rose-400',
  },
}

function LaptopCodeIcon() {
  return (
    <div className="relative flex h-20 w-24 shrink-0 items-center justify-center">
      <div
        aria-hidden="true"
        className="absolute inset-1 rounded-2xl bg-violet-500/30 blur-xl"
      />
      <svg
        viewBox="0 0 110 88"
        className="relative h-20 w-24 drop-shadow-[0_10px_22px_rgba(59,130,246,0.4)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="laptopLid" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#312E81" />
          </linearGradient>
          <linearGradient id="laptopScreen" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1E1B4B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id="laptopBase" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#818CF8" />
            <stop offset="50%" stopColor="#C4B5FD" />
            <stop offset="100%" stopColor="#6366F1" />
          </linearGradient>
        </defs>

        {/* Screen bezel */}
        <rect
          x="18"
          y="10"
          width="74"
          height="48"
          rx="7"
          fill="url(#laptopLid)"
          stroke="#A5B4FC"
          strokeWidth="1.3"
        />
        {/* Inner screen */}
        <rect
          x="22"
          y="14"
          width="66"
          height="40"
          rx="4"
          fill="url(#laptopScreen)"
        />
        {/* </> inside laptop */}
        <path
          d="M44 28 L36 34 L44 40 M66 28 L74 34 L66 40 M58 26 L52 42"
          fill="none"
          stroke="#60A5FA"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Keyboard base */}
        <path
          d="M10 60 L100 60 L106 70 C107 72, 105 74, 102 74 L8 74 C5 74, 3 72, 4 70 Z"
          fill="url(#laptopBase)"
        />
        <rect
          x="44"
          y="64"
          width="22"
          height="3"
          rx="1.5"
          fill="#1E1B4B"
          opacity="0.45"
        />
      </svg>
    </div>
  )
}

export function ChallengeHeader({
  title,
  description,
  difficulty,
  points,
}: ChallengeHeaderProps) {
  const diffStyle = DIFFICULTY_STYLES[difficulty]

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="relative overflow-hidden rounded-2xl border border-violet-400/25 bg-gradient-to-r from-[#211E5A]/90 via-[#322274]/85 to-[#25266C]/90 px-5 py-5 shadow-[0_18px_45px_-16px_rgba(91,33,182,0.6),inset_0_1px_0_rgba(255,255,255,0.14)] sm:px-6"
    >
      {/* Decorative purple/blue glowing waves */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1000 180"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="hdrWaveA" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.16" />
            <stop offset="50%" stopColor="#6366F1" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.22" />
          </linearGradient>
          <linearGradient id="hdrWaveB" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#A855F7" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#4F46E5" stopOpacity="0.12" />
          </linearGradient>
        </defs>
        <path
          fill="url(#hdrWaveA)"
          d="M0,120 C220,55 430,165 690,92 C820,56 920,85 1000,60 L1000,180 L0,180 Z"
        />
        <path
          fill="url(#hdrWaveB)"
          d="M0,145 C260,115 490,40 760,118 C880,152 940,115 1000,100 L1000,180 L0,180 Z"
        />
      </svg>

      <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        {/* Left: Laptop Icon + Title Info */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <LaptopCodeIcon />

          <div>
            {/* Difficulty Pill */}
            <div className="mb-2 flex items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${diffStyle.badge}`}
              >
                <span>{difficulty}</span>
                <span className="inline-flex items-end gap-[2px]" aria-hidden="true">
                  {[1, 2, 3].map((bar) => (
                    <span
                      key={bar}
                      className={`w-[3px] rounded-sm ${
                        bar <= diffStyle.bars
                          ? diffStyle.barColor
                          : 'bg-white/25'
                      }`}
                      style={{ height: `${bar * 3 + 3}px` }}
                    />
                  ))}
                </span>
              </span>
            </div>

            <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              {title}
            </h1>
            <p className="mt-1 text-sm text-indigo-100/80">{description}</p>
          </div>
        </div>

        {/* Right: Points Pill + Decorative </> */}
        <div className="flex items-center justify-between gap-5 md:justify-end">
          <div className="inline-flex items-center gap-2 rounded-xl border border-amber-300/20 bg-[#121536]/80 px-4 py-2 shadow-[0_8px_20px_rgba(0,0,0,0.3)] backdrop-blur-md">
            <Trophy className="h-4 w-4 text-amber-400" />
            <span className="text-sm font-bold text-white">{points} pts</span>
          </div>

          <div
            aria-hidden="true"
            className="hidden select-none font-mono-code text-4xl font-bold tracking-tighter text-violet-300/35 drop-shadow-[0_0_16px_rgba(167,139,250,0.45)] sm:block"
          >
            &lt;/&gt;
          </div>
        </div>
      </div>
    </motion.section>
  )
}
