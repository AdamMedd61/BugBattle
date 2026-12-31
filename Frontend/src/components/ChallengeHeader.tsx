import type { Difficulty } from '../types/challenge'

interface ChallengeHeaderProps {
  title: string
  description: string
  difficulty: Difficulty
  points: number
  levelLabel?: string
  remainingSeconds?: number
  durationSeconds?: number
}

const DIFFICULTY_DOT_COLORS: Record<Difficulty, string> = {
  Easy: 'bg-emerald-400',
  Medium: 'bg-amber-400',
  Hard: 'bg-rose-400',
}

export function ChallengeHeader({
  title,
  description,
  difficulty,
  points,
  levelLabel,
  remainingSeconds,
  durationSeconds = 30,
}: ChallengeHeaderProps) {
  const hasTimer = typeof remainingSeconds === 'number'
  const clampedRemaining = hasTimer
    ? Math.max(0, Math.min(durationSeconds, remainingSeconds))
    : 0
  const timerPercent = hasTimer
    ? Math.round((clampedRemaining / durationSeconds) * 100)
    : 100
  const isUrgent = hasTimer && clampedRemaining <= 5
  const isWarning = hasTimer && clampedRemaining > 5 && clampedRemaining <= 10

  return (
    <section className="surface-card rounded-xl px-5 py-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="mb-1.5 flex items-center gap-3 text-xs text-zinc-400">
            {levelLabel && (
              <span className="font-mono-code text-zinc-300">{levelLabel}</span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`h-1.5 w-1.5 rounded-full ${DIFFICULTY_DOT_COLORS[difficulty]}`}
              />
              {difficulty}
            </span>
            <span className="font-mono-code text-zinc-400">{points} pts</span>
          </div>

          <h1 className="text-lg font-semibold tracking-tight text-zinc-100 sm:text-xl">
            {title}
          </h1>
          <p className="mt-0.5 text-sm text-zinc-400">{description}</p>
        </div>

        {hasTimer && (
          <div
            role="timer"
            aria-live="polite"
            aria-label={`Time remaining: ${clampedRemaining} seconds`}
            className="min-w-[128px] rounded-lg border border-white/[0.08] bg-[#0B0D12] px-3.5 py-2"
          >
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[11px] font-medium text-zinc-500">
                Time
              </span>
              <span
                className={`font-mono-code text-lg font-semibold ${
                  isUrgent
                    ? 'text-rose-400'
                    : isWarning
                      ? 'text-amber-300'
                      : 'text-zinc-100'
                }`}
              >
                00:{String(clampedRemaining).padStart(2, '0')}
              </span>
            </div>
            <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/[0.07]">
              <div
                className={`h-full transition-all duration-300 ${
                  isUrgent
                    ? 'bg-rose-400'
                    : isWarning
                      ? 'bg-amber-400'
                      : 'bg-[#7C5CFF]'
                }`}
                style={{ width: `${timerPercent}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
