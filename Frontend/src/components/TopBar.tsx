import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  ArrowLeft,
  Check,
  ChevronDown,
  LogOut,
  Menu,
  Pencil,
  Settings,
} from 'lucide-react'

interface TopBarProps {
  username: string
  hasSavedUsername: boolean
  backLabel?: string
  onBack: () => void
  onOpenMobileMenu: () => void
  onUpdateUsername: (nextUsername: string) => void
  onOpenSettings: () => void
  onClearUsername: () => void
}

export function TopBar({
  username,
  hasSavedUsername,
  backLabel = 'Back',
  onBack,
  onOpenMobileMenu,
  onUpdateUsername,
  onOpenSettings,
  onClearUsername,
}: TopBarProps) {
  const displayName = username.trim() || 'Guest'
  const initial = displayName.slice(0, 1).toUpperCase() || 'G'

  const [menuOpen, setMenuOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [draftUsername, setDraftUsername] = useState(
    hasSavedUsername ? displayName : '',
  )
  const [editError, setEditError] = useState<string | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return

    const handlePointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false)
        setIsEditing(false)
        setEditError(null)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        setIsEditing(false)
        setEditError(null)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [menuOpen])

  const handleToggleMenu = () => {
    setMenuOpen((prev) => {
      const next = !prev
      if (next) {
        setDraftUsername(hasSavedUsername ? displayName : '')
        setIsEditing(false)
        setEditError(null)
      }
      return next
    })
  }

  const handleStartEditing = () => {
    setDraftUsername(hasSavedUsername ? displayName : '')
    setEditError(null)
    setIsEditing(true)
  }

  const handleSaveEdit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = draftUsername.trim()
    if (trimmed.length < 2) {
      setEditError('Min 2 characters.')
      return
    }
    if (trimmed.length > 20) {
      setEditError('Max 20 characters.')
      return
    }
    onUpdateUsername(trimmed)
    setIsEditing(false)
    setEditError(null)
    setMenuOpen(false)
  }

  return (
    <header className="relative z-20 flex items-center justify-between gap-3 border-b border-white/[0.06] pb-3.5">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-[#11141B] text-zinc-300 transition hover:bg-[#161A23] hover:text-white lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-400 transition hover:bg-white/[0.05] hover:text-zinc-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{backLabel}</span>
        </button>
      </div>

      {/* User Profile Dropdown */}
      <div ref={menuRef} className="relative">
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          onClick={handleToggleMenu}
          className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-[#11141B] py-1 pr-2.5 pl-1.5 text-xs font-medium text-zinc-200 transition hover:border-white/[0.14] hover:bg-[#161A23]"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded bg-[#7C5CFF]/25 text-[11px] font-semibold text-[#B4A1FF]">
            {initial}
          </span>
          <span>{displayName}</span>
          <ChevronDown
            className={`h-3 w-3 text-zinc-500 transition-transform ${
              menuOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {menuOpen && (
          <div
            role="menu"
            className="surface-card absolute right-0 z-40 mt-2 w-60 overflow-hidden rounded-xl shadow-2xl"
          >
            {/* Current User Header */}
            <div className="flex items-center gap-2.5 border-b border-white/[0.06] px-3.5 py-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#7C5CFF]/20 text-xs font-semibold text-[#B4A1FF]">
                {initial}
              </span>
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-zinc-100">
                  {displayName}
                </div>
                <div className="text-[11px] text-zinc-500">
                  {hasSavedUsername ? 'Saved locally' : 'No username saved'}
                </div>
              </div>
            </div>

            {isEditing ? (
              <form
                onSubmit={handleSaveEdit}
                className="space-y-2 border-b border-white/[0.06] p-3"
              >
                <label
                  htmlFor="topbar-edit-username"
                  className="block text-[11px] font-medium text-zinc-400"
                >
                  Username
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    id="topbar-edit-username"
                    type="text"
                    autoFocus
                    maxLength={20}
                    value={draftUsername}
                    onChange={(e) => {
                      setDraftUsername(e.target.value)
                      if (editError) setEditError(null)
                    }}
                    placeholder="Enter username"
                    className="min-w-0 flex-1 rounded-md border border-white/[0.09] bg-[#0B0D12] px-2.5 py-1.5 text-xs text-zinc-100 placeholder-zinc-600 outline-none focus:border-[#7C5CFF]"
                  />
                  <button
                    type="submit"
                    aria-label="Save username"
                    className="btn-primary inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-xs font-medium"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Save</span>
                  </button>
                </div>
                {editError && (
                  <p className="text-[11px] text-rose-400">{editError}</p>
                )}
              </form>
            ) : (
              <div className="p-1.5">
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleStartEditing}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-zinc-300 transition hover:bg-white/[0.05] hover:text-zinc-100"
                >
                  <Pencil className="h-3.5 w-3.5 text-zinc-500" />
                  <span>Edit Username</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false)
                    onOpenSettings()
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-zinc-300 transition hover:bg-white/[0.05] hover:text-zinc-100"
                >
                  <Settings className="h-3.5 w-3.5 text-zinc-500" />
                  <span>Settings</span>
                </button>

                <div className="my-1 border-t border-white/[0.06]" />

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false)
                    setIsEditing(false)
                    onClearUsername()
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-rose-400 transition hover:bg-rose-500/10"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out / Clear Username</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  )
}
