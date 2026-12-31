import { BarChart3, Code2, Settings, Swords, Trophy, X } from 'lucide-react'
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
  icon: typeof Swords
}

const NAV_ITEMS: NavItem[] = [
  { id: 'challenges', label: 'Challenges', icon: Swords },
  { id: 'progress', label: 'My Progress', icon: BarChart3 },
  { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
  { id: 'settings', label: 'Settings', icon: Settings },
]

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
    <div className="flex h-full flex-col justify-between px-3 py-5">
      <div>
        <div className="mb-6 flex items-center justify-between px-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#7C5CFF]/15 text-[#9B82FF] ring-1 ring-[#7C5CFF]/30">
              <Code2 className="h-4 w-4" />
            </div>
            <span className="text-[15px] font-semibold tracking-tight text-zinc-100">
              BugBattle
            </span>
          </div>

          {showCloseButton && onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="rounded-md p-1 text-zinc-400 transition hover:bg-white/[0.06] hover:text-zinc-100 lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <nav aria-label="Primary Navigation" className="space-y-0.5">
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
                className={`relative flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium transition-colors ${
                  isActive
                    ? 'bg-white/[0.07] text-zinc-100'
                    : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 bottom-1.5 left-0 w-[2px] rounded-r bg-[#7C5CFF]"
                  />
                )}
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-[#9B82FF]' : 'text-zinc-500'
                  }`}
                />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>
      </div>

      <div className="border-t border-white/[0.06] px-2.5 pt-3 text-[11px] text-zinc-500">
        BugBattle Arena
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
      <aside className="relative z-20 hidden w-[220px] shrink-0 border-r border-white/[0.07] bg-[#0D1017] lg:block">
        <SidebarContent
          activeSection={activeSection}
          onSelectSection={onSelectSection}
        />
      </aside>

      {isMobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/70"
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[240px] border-r border-white/[0.07] bg-[#0D1017]">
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
