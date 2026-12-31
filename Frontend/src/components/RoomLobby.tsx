import { useRef, useState } from 'react'
import type { ClipboardEvent, FormEvent, KeyboardEvent } from 'react'
import { Bug, Check, Copy, Play } from 'lucide-react'
import type { BotDifficultyPreset, Room } from '../types/multiplayer'

interface RoomLobbyProps {
  username: string
  room: Room | null
  isRealtimeConfigured: boolean
  joinError: string | null
  onCreateRoom: () => void
  onJoinRoom: (code: string) => void
  onChangeBotPreset: (preset: BotDifficultyPreset) => void
  onStartChallenge: () => void
  onLeaveRoom: () => void
  onSoloPractice: () => void
  onClearJoinError: () => void
}

const BOT_SELECT_OPTIONS: Array<{
  id: BotDifficultyPreset
  label: string
}> = [
  { id: 'balanced', label: 'Balanced (2)' },
  { id: 'fast', label: 'Fast (2)' },
  { id: 'slow', label: 'Slow (2)' },
  { id: 'none', label: 'Off (Solo)' },
]

const EMPTY_DIGITS = ['', '', '', '', '', '']

function EditorTitleBar({ filename }: { filename: string }) {
  return (
    <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#0D1017] px-4 py-2.5">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-white/[0.1]" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/[0.1]" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/[0.1]" />
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#11141B] px-2.5 py-1">
          <Bug className="h-3.5 w-3.5 text-[#FACC15]" aria-hidden="true" />
          <span className="font-mono-code text-xs font-medium text-zinc-200">
            {filename}
          </span>
        </div>
      </div>

      <span className="font-mono-code text-[11px] text-zinc-600">
        javascript
      </span>
    </div>
  )
}

export function RoomLobby({
  username,
  room,
  isRealtimeConfigured,
  joinError,
  onCreateRoom,
  onJoinRoom,
  onChangeBotPreset,
  onStartChallenge,
  onLeaveRoom,
  onSoloPractice,
  onClearJoinError,
}: RoomLobbyProps) {
  const [codeDigits, setCodeDigits] = useState<string[]>(EMPTY_DIGITS)
  const [localValidation, setLocalValidation] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const digitInputRefs = useRef<Array<HTMLInputElement | null>>([])

  const joinCode = codeDigits.join('')
  const isCodeComplete = /^\d{6}$/.test(joinCode)

  const updateDigits = (nextDigits: string[]) => {
    setCodeDigits(nextDigits)
    if (localValidation) setLocalValidation(null)
    if (joinError) onClearJoinError()
  }

  const handleDigitChange = (index: number, rawValue: string) => {
    const cleaned = rawValue.replace(/\D/g, '')

    if (!cleaned) {
      const next = [...codeDigits]
      next[index] = ''
      updateDigits(next)
      return
    }

    if (cleaned.length > 1) {
      const next = [...codeDigits]
      const startIdx = cleaned.length >= 6 ? 0 : index
      const chars = cleaned.slice(0, 6 - startIdx).split('')
      chars.forEach((ch, offset) => {
        next[startIdx + offset] = ch
      })
      updateDigits(next)
      const focusIdx = Math.min(5, startIdx + chars.length)
      digitInputRefs.current[focusIdx]?.focus()
      return
    }

    const next = [...codeDigits]
    next[index] = cleaned
    updateDigits(next)
    if (index < 5) {
      digitInputRefs.current[index + 1]?.focus()
    }
  }

  const handleDigitKeyDown = (
    index: number,
    e: KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === 'Backspace') {
      e.preventDefault()
      const next = [...codeDigits]
      if (next[index]) {
        next[index] = ''
        updateDigits(next)
      } else if (index > 0) {
        next[index - 1] = ''
        updateDigits(next)
        digitInputRefs.current[index - 1]?.focus()
      }
      return
    }

    if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault()
      digitInputRefs.current[index - 1]?.focus()
      return
    }

    if (e.key === 'ArrowRight' && index < 5) {
      e.preventDefault()
      digitInputRefs.current[index + 1]?.focus()
      return
    }

    if (/^[0-9]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault()
      const next = [...codeDigits]
      next[index] = e.key
      updateDigits(next)
      if (index < 5) {
        digitInputRefs.current[index + 1]?.focus()
      }
    }
  }

  const handleDigitPaste = (
    index: number,
    e: ClipboardEvent<HTMLInputElement>,
  ) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '')
    if (!pasted) return
    e.preventDefault()

    const next = [...codeDigits]
    const startIdx = pasted.length >= 6 ? 0 : index
    const chars = pasted.slice(0, 6 - startIdx).split('')
    chars.forEach((ch, offset) => {
      next[startIdx + offset] = ch
    })
    updateDigits(next)

    const nextFocus = Math.min(5, startIdx + chars.length)
    digitInputRefs.current[nextFocus]?.focus()
  }

  const handleJoinSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!/^\d{6}$/.test(joinCode)) {
      setLocalValidation('Enter a 6-digit numeric code.')
      return
    }
    setLocalValidation(null)
    onJoinRoom(joinCode)
  }

  const handleCopyCode = async () => {
    if (!room) return
    try {
      await navigator.clipboard.writeText(room.code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
    }
  }

  if (!room) {
    return (
      <div className="relative flex flex-1 flex-col items-center justify-center py-6">
        <div className="surface-card relative z-10 w-full max-w-3xl overflow-hidden rounded-xl border border-white/[0.08] bg-[#11141B] shadow-[0_24px_64px_rgba(0,0,0,0.65)]">
          <EditorTitleBar filename="lobby.js" />

          {/* Header */}
          <div className="border-b border-white/[0.08] px-6 py-5 sm:px-7">
            <h1 className="font-mono-code text-lg font-semibold tracking-tight text-zinc-100 sm:text-xl">
              Match Lobby
            </h1>
            <p className="font-mono-code mt-1 text-xs text-zinc-500">
              // 3 rounds · 30s per round
            </p>
          </div>

          {/* Two Panes separated by one vertical divider (stacked on mobile) */}
          <div className="grid grid-cols-1 divide-y divide-white/[0.08] md:grid-cols-2 md:divide-x md:divide-y-0">
            {/* Left Pane: createRoom() */}
            <section className="flex flex-col justify-between p-6 sm:p-7">
              <div>
                <h2 className="font-mono-code text-sm font-medium text-zinc-100">
                  createRoom<span className="text-zinc-400">()</span>
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                  Generate a 6-digit room code and host a 3-round bug-fixing
                  match.
                </p>
              </div>

              <button
                type="button"
                onClick={onCreateRoom}
                className="mt-6 w-full cursor-pointer rounded-lg bg-[#7C5CFF] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#6D4AFF]"
              >
                Create Room
              </button>
            </section>

            {/* Right Pane: joinRoom(code) */}
            <section className="flex flex-col justify-between p-6 sm:p-7">
              <form
                onSubmit={handleJoinSubmit}
                className="flex h-full flex-col justify-between"
              >
                <div>
                  <h2 className="font-mono-code text-sm font-medium text-zinc-100">
                    joinRoom<span className="text-zinc-400">(code)</span>
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                    Enter a 6-digit code to join an existing room.
                  </p>

                  <div className="mt-4">
                    <div
                      className="grid grid-cols-6 gap-2"
                      role="group"
                      aria-label="6-digit room code"
                    >
                      {codeDigits.map((digit, index) => (
                        <input
                          key={index}
                          id={index === 0 ? 'join-room-code' : undefined}
                          ref={(el) => {
                            digitInputRefs.current[index] = el
                          }}
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          maxLength={6}
                          autoComplete="one-time-code"
                          aria-label={`Room code digit ${index + 1}`}
                          value={digit}
                          placeholder="0"
                          onFocus={(e) => e.currentTarget.select()}
                          onChange={(e) =>
                            handleDigitChange(index, e.target.value)
                          }
                          onKeyDown={(e) => handleDigitKeyDown(index, e)}
                          onPaste={(e) => handleDigitPaste(index, e)}
                          className={`font-mono-code h-10 w-full rounded-lg border bg-[#0B0D12] text-center text-sm font-semibold text-zinc-100 placeholder-zinc-700 outline-none transition focus:border-[#7C5CFF] ${
                            digit
                              ? 'border-white/[0.18]'
                              : 'border-white/[0.09]'
                          }`}
                        />
                      ))}
                    </div>

                    {(localValidation || joinError) && (
                      <p className="mt-2 text-xs text-rose-400">
                        {localValidation || joinError}
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  className={`mt-6 w-full cursor-pointer rounded-lg px-4 py-2.5 text-xs font-medium transition ${
                    isCodeComplete
                      ? 'bg-[#7C5CFF] text-white hover:bg-[#6D4AFF]'
                      : 'border border-white/[0.09] bg-[#161A23] text-zinc-300 hover:border-white/[0.15] hover:bg-[#1C212D]'
                  }`}
                >
                  Join Room
                </button>
              </form>
            </section>
          </div>

          {/* Status Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] bg-[#0D1017] px-4 py-2.5 text-[11px] text-zinc-500">
            <span className="font-mono-code inline-flex items-center gap-1.5">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isRealtimeConfigured ? 'bg-emerald-400' : 'bg-zinc-500'
                }`}
              />
              <span>
                {isRealtimeConfigured ? 'Realtime sync' : 'Local preview'}
              </span>
            </span>

            <div className="font-mono-code flex items-center gap-3">
              <span className="text-zinc-400">{username}</span>
              <span aria-hidden="true" className="text-zinc-700">
                ·
              </span>
              <button
                type="button"
                onClick={onSoloPractice}
                className="cursor-pointer font-medium text-zinc-300 transition hover:text-white"
              >
                Solo practice →
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Waiting Room in matching Editor Window style (room.js)
  return (
    <div className="relative flex flex-1 flex-col items-center justify-center py-6">
      <div className="surface-card relative z-10 w-full max-w-3xl overflow-hidden rounded-xl border border-white/[0.08] bg-[#11141B] shadow-[0_24px_64px_rgba(0,0,0,0.65)]">
        <EditorTitleBar filename="room.js" />

        {/* Room Code Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] px-6 py-5 sm:px-7">
          <div>
            <div className="font-mono-code text-xs text-zinc-500">
              // room code
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-3">
              <span className="font-mono-code text-3xl font-semibold tracking-[0.2em] text-zinc-100 sm:text-4xl">
                {room.code}
              </span>
              <button
                type="button"
                onClick={handleCopyCode}
                aria-label="Copy room code"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#161A23] px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-white/[0.16] hover:text-white"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-zinc-400" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="font-mono-code text-left text-xs text-zinc-500 sm:text-right">
            <div className="text-zinc-300">
              {room.players.length}{' '}
              {room.players.length === 1 ? 'player' : 'players'}
            </div>
            <div className="mt-1">// 3 rounds · 30s per round</div>
          </div>
        </div>

        {/* Player List */}
        <div className="divide-y divide-white/[0.06]">
          {room.players.map((player) => {
            const isCurrentUser =
              player.username === username && !player.isSimulatedBot
            const initial = player.username.slice(0, 1).toUpperCase()
            const roleTags = [
              player.isHost ? 'host' : null,
              isCurrentUser ? 'you' : null,
              player.isSimulatedBot ? 'bot' : null,
            ]
              .filter(Boolean)
              .join(' · ')

            return (
              <div
                key={player.id}
                className="flex items-center justify-between px-6 py-3.5 sm:px-7"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono-code flex h-7 w-7 items-center justify-center rounded-md border border-white/[0.08] bg-[#0B0D12] text-xs font-medium text-zinc-200">
                    {initial}
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono-code text-sm font-medium text-zinc-100">
                      {player.username}
                    </span>
                    {roleTags && (
                      <span className="font-mono-code text-xs text-zinc-500">
                        {roleTags}
                      </span>
                    )}
                  </div>
                </div>

                <span className="font-mono-code inline-flex items-center gap-1.5 text-xs text-zinc-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Ready
                </span>
              </div>
            )
          })}
        </div>

        {/* Action Row */}
        <div className="flex items-center justify-between gap-3 border-t border-white/[0.08] px-6 py-4 sm:px-7">
          <button
            type="button"
            onClick={onLeaveRoom}
            className="cursor-pointer rounded-lg px-3 py-2 text-xs font-medium text-zinc-400 transition hover:bg-white/[0.04] hover:text-zinc-200"
          >
            Leave
          </button>

          <button
            type="button"
            onClick={onStartChallenge}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#7C5CFF] px-5 py-2.5 text-xs font-medium text-white transition hover:bg-[#6D4AFF]"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>Start Match</span>
          </button>
        </div>

        {/* Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] bg-[#0D1017] px-4 py-2.5 text-[11px] text-zinc-500">
          <span className="font-mono-code inline-flex items-center gap-1.5">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isRealtimeConfigured ? 'bg-emerald-400' : 'bg-zinc-500'
              }`}
            />
            <span>
              {isRealtimeConfigured ? 'Realtime sync' : 'Local preview'}
            </span>
          </span>

          {!isRealtimeConfigured ? (
            <label className="font-mono-code inline-flex items-center gap-2">
              <span>Dev: Bots</span>
              <select
                aria-label="Dev simulated bots"
                value={room.botPreset}
                onChange={(e) =>
                  onChangeBotPreset(e.target.value as BotDifficultyPreset)
                }
                className="rounded-md border border-white/[0.08] bg-[#11141B] px-2 py-1 text-[11px] text-zinc-300 outline-none focus:border-[#7C5CFF]"
              >
                {BOT_SELECT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <span className="font-mono-code text-zinc-400">{username}</span>
          )}
        </div>
      </div>
    </div>
  )
}
