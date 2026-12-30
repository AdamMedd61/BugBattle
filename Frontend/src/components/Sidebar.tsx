import { BarChart3, Crown, Settings, Trophy, X } from 'lucide-react'
import { motion } from 'framer-motion'
import type { NavSection } from '../types/challenge'

interface SidebarProps {
  activeSection: NavSection
  onSelectSection: (section: NavSection) => void
  isMobileOpen: boolean
  onCloseMobile: () => void
}

interface NavItem {
  id: NavSection
  label: string
  icon: typeof Trophy
}

const NAV_ITEMS: NavItem[] = [
  { id: 'challenges', label: 'Challenges', icon: Trophy },
  { id: 'progress', label: 'My Progress', icon: BarChart3 },
  { id: 'leaderboard', label: 'Leaderboard', icon: Crown },
  { id: 'settings', label: 'Settings', icon: Settings },
]

function RocketIllustration() {
  return (
    <svg
      viewBox="0 0 88 88"
      className="h-14 w-14 drop-shadow-[0_6px_14px_rgba(139,92,246,0.45)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="rocketBody" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="65%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>
        <linearGradient id="rocketNose" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F43F5E" />
          <stop offset="100%" stopColor="#E11D48" />
        </linearGradient>
        <linearGradient id="rocketFlame" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="55%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#EF4444" />
        </linearGradient>
        <linearGradient id="rocketFin" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#818CF8" />
          <stop offset="100%" stopColor="#6D28D9" />
        </linearGradient>
      </defs>

      {/* Stars */}
      <circle cx="16" cy="24" r="1.6" fill="#C4B5FD" opacity="0.85" />
      <circle cx="72" cy="56" r="1.5" fill="#7DD3FC" opacity="0.85" />
      <circle cx="64" cy="18" r="1.2" fill="#FDE68A" opacity="0.9" />

      <g transform="translate(44 44) rotate(42) translate(-44 -44)">
        {/* Exhaust Flame */}
        <path
          d="M38 62 C38 72, 44 80, 44 80 C44 80, 50 72, 50 62 Z"
          fill="url(#rocketFlame)"
        />
        <path
          d="M41 62 C41 69, 44 74, 44 74 C44 74, 47 69, 47 62 Z"
          fill="#FEF9C3"
        />

        {/* Side Fins */}
        <path d="M32 48 L22 61 L33 60 Z" fill="url(#rocketFin)" />
        <path d="M56 48 L66 61 L55 60 Z" fill="url(#rocketFin)" />

        {/* Body */}
        <path
          d="M44 12 C56 24, 58 43, 54 61 L34 61 C30 43, 32 24, 44 12 Z"
          fill="url(#rocketBody)"
        />

        {/* Nose cone */}
        <path
          d="M44 12 C50 18, 53 25, 54 31 L34 31 C35 25, 38 18, 44 12 Z"
          fill="url(#rocketNose)"
        />

        {/* Window */}
        <circle
          cx="44"
          cy="41"
          r="6.5"
          fill="#1E1B4B"
          stroke="#93C5FD"
          strokeWidth="2.2"
        />
        <circle cx="42.5" cy="39.5" r="2" fill="#38BDF8" opacity="0.85" />
      </g>
    </svg>
  )
}

function SidebarContent({
  activeSection,
  onSelectSection,
  onCloseMobile,
  showCloseButton,
}: {
  activeSection: NavSection
  onSelectSection: (section: NavSection) => void
  onCloseMobile?: () => void
  showCloseButton?: boolean
}) {
  return (
    <div className="relative flex h-full flex-col justify-between overflow-hidden px-4 py-6">
      {/* Subtle purple radial top glow + bottom sidebar wave */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 -left-12 h-48 w-48 rounded-full bg-violet-600/20 blur-3xl"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 240 160"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-36 w-full opacity-40"
      >
        <path
          fill="url(#sidebarWave)"
          d="M0,90 C60,40 140,130 240,65 L240,160 L0,160 Z"
        />
        <defs>
          <linearGradient id="sidebarWave" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4338CA" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.2" />
          </linearGradient>
        </defs>
      </svg>

      {/* Top Section: Brand + Nav */}
      <div className="relative z-10">
        <div className="mb-8 flex items-center justify-between px-1">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/25 via-indigo-500/20 to-blue-500/20 ring-1 ring-violet-400/35 shadow-[0_0_20px_rgba(139,92,246,0.35)]">
              <svg
                viewBox="0 0 32 32"
                className="h-6 w-6"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient
                    id="brandBrackets"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#A78BFA" />
                    <stop offset="100%" stopColor="#60A5FA" />
                  </linearGradient>
                </defs>
                <path
                  d="M12 9 L5 16 L12 23 M20 9 L27 16 L20 23"
                  fill="none"
                  stroke="url(#brandBrackets)"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div>
              <div className="text-[17px] font-bold tracking-tight text-white">
                DevChallenge
              </div>
              <div className="text-[11px] font-medium text-indigo-200/65">
                Code. Solve. Improve.
              </div>
            </div>
          </div>

          {showCloseButton && onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <nav aria-label="Primary Navigation" className="space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = activeSection === item.id

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectSection(item.id)
                  onCloseMobile?.()
                }}
                className={`group relative flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'text-white'
                    : 'text-slate-300/80 hover:bg-white/[0.05] hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="sidebarActivePill"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 shadow-[0_6px_22px_rgba(124,58,237,0.52),inset_0_1px_0_rgba(255,255,255,0.22)]"
                  />
                )}
                <Icon
                  className={`relative z-10 h-[18px] w-[18px] shrink-0 transition-transform duration-200 ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-400 group-hover:text-indigo-200'
                  }`}
                />
                <span className="relative z-10">{item.label}</span>
              </button>
            )
          })}
        </nav>
      </div>

      {/* Bottom Motivational Card */}
      <div className="relative z-10 mt-6 overflow-hidden rounded-2xl border border-indigo-400/20 bg-gradient-to-b from-[#1A1F4D]/85 to-[#12163A]/95 p-4 text-center shadow-[0_14px_34px_-12px_rgba(79,70,229,0.45)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-6 left-1/2 h-24 w-24 -translate-x-1/2 rounded-full bg-violet-500/25 blur-2xl"
        />
        <div className="relative flex flex-col items-center">
          <div className="animate-float-slow mb-1">
            <RocketIllustration />
          </div>
          <p className="text-[15px] font-bold text-white">Keep coding!</p>
          <p className="mt-0.5 text-[11.5px] text-indigo-200/75">
            You&apos;re on the right track 🚀
          </p>
        </div>
      </div>
    </div>
  )
}

export function Sidebar({
  activeSection,
  onSelectSection,
  isMobileOpen,
  onCloseMobile,
}: SidebarProps) {
  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-[236px] shrink-0 border-r border-indigo-400/15 bg-[#0C102B]/85 backdrop-blur-xl lg:block">
        <SidebarContent
          activeSection={activeSection}
          onSelectSection={onSelectSection}
        />
      </aside>

      {/* Mobile / Tablet Slide-over Sidebar */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[256px] border-r border-indigo-400/20 bg-[#0B0F29] shadow-2xl">
            <SidebarContent
              activeSection={activeSection}
              onSelectSection={onSelectSection}
              onCloseMobile={onCloseMobile}
              showCloseButton
            />
          </aside>
        </div>
      )}
    </>
  )
}
