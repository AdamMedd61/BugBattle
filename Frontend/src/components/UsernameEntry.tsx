import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowRight, Code2 } from 'lucide-react'

interface UsernameEntryProps {
  initialUsername?: string
  onSubmitUsername: (username: string) => void
}

export function UsernameEntry({
  initialUsername = '',
  onSubmitUsername,
}: UsernameEntryProps) {
  const [username, setUsername] = useState(initialUsername)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = username.trim()
    if (trimmed.length < 2) {
      setError('Enter at least 2 characters.')
      return
    }
    if (trimmed.length > 20) {
      setError('Maximum 20 characters.')
      return
    }
    setError(null)
    onSubmitUsername(trimmed)
  }

  return (
    <div className="flex flex-1 items-center justify-center py-10">
      <div className="surface-card w-full max-w-sm rounded-xl p-6">
        <div className="mb-5 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#7C5CFF]/15 text-[#9B82FF] ring-1 ring-[#7C5CFF]/30">
            <Code2 className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-base font-semibold tracking-tight text-zinc-100">
              BugBattle
            </h1>
            <p className="text-xs text-zinc-500">
              Enter a display name to continue
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="bugbattle-username"
              className="mb-1.5 block text-xs font-medium text-zinc-400"
            >
              Username
            </label>
            <input
              id="bugbattle-username"
              type="text"
              autoFocus
              maxLength={20}
              value={username}
              onChange={(e) => {
                setUsername(e.target.value)
                if (error) setError(null)
              }}
              placeholder="e.g. sadik"
              className="w-full rounded-lg border border-white/[0.09] bg-[#0B0D12] px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition focus:border-[#7C5CFF]"
            />
            {error && (
              <p className="mt-1.5 text-xs text-rose-400">{error}</p>
            )}
          </div>

          <button
            type="submit"
            className="btn-primary inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium"
          >
            <span>Continue</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </div>
  )
}
