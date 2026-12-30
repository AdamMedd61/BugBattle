import { ArrowLeft, Bell, ChevronDown, Menu } from 'lucide-react'

interface TopBarProps {
  username?: string
  hasUnreadNotifications?: boolean
  onBack: () => void
  onOpenMobileMenu: () => void
}

export function TopBar({
  username = 'Sadik',
  hasUnreadNotifications = true,
  onBack,
  onOpenMobileMenu,
}: TopBarProps) {
  return (
    <header className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-slate-200 transition hover:border-violet-400/40 hover:bg-white/10 lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#171B3E]/80 px-4 py-1.5 text-xs font-medium text-slate-200 shadow-inner transition hover:border-violet-400/40 hover:bg-[#1E2350] hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-slate-300" />
          <span>Back</span>
        </button>
      </div>

      <div className="flex items-center gap-3">
        {/* Notification Bell */}
        <button
          type="button"
          aria-label="Notifications"
          className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-slate-200 transition hover:border-violet-400/40 hover:bg-white/[0.08]"
        >
          <Bell className="h-4 w-4" />
          {hasUnreadNotifications && (
            <span className="absolute top-1.5 right-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-[#0D102B]" />
          )}
        </button>

        {/* User Profile Pill */}
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1 pr-2.5 pl-1.5 text-xs font-medium text-slate-100 transition hover:border-violet-400/35 hover:bg-white/[0.08]"
        >
          <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-indigo-400 to-violet-600 ring-1 ring-white/25">
            <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
              <circle cx="16" cy="12" r="5" fill="#FDE68A" />
              <path
                d="M11 11 C11 7.5, 21 7.5, 21 11 C21 9, 18.5 8, 16 8 C13.5 8, 11 9, 11 11 Z"
                fill="#1E293B"
              />
              <path
                d="M7 29 C7 22, 11 19, 16 19 C21 19, 25 22, 25 29 Z"
                fill="#38BDF8"
              />
            </svg>
          </span>
          <span>{username}</span>
          <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
        </button>
      </div>
    </header>
  )
}
