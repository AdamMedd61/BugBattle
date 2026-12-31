import { FastForward } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import type { RoundResult } from '../types/multiplayer'

interface RoundTransitionOverlayProps {
  isOpen: boolean
  roundResult: RoundResult | null
  hasNextLevel: boolean
  nextLevelTitle?: string
  onAdvanceNow: () => void
}

export function RoundTransitionOverlay({
  isOpen,
  roundResult,
  hasNextLevel,
  nextLevelTitle,
  onAdvanceNow,
}: RoundTransitionOverlayProps) {
  return (
    <AnimatePresence>
      {isOpen && roundResult && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="round-transition-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="surface-card w-full max-w-md rounded-xl p-6"
          >
            <div className="text-xs font-medium text-emerald-400">
              All players finished
            </div>

            <h2
              id="round-transition-title"
              className="mt-1 text-lg font-semibold text-zinc-100"
            >
              Level {roundResult.levelIndex + 1} complete
            </h2>
            <p className="mt-1 text-xs text-zinc-400">
              {hasNextLevel
                ? `Advancing to Level ${roundResult.levelIndex + 2}: ${nextLevelTitle ?? ''}`
                : 'Loading final standings...'}
            </p>

            <div className="surface-card mt-4 divide-y divide-white/[0.06] overflow-hidden rounded-lg">
              {roundResult.standings.map((entry) => (
                <div
                  key={entry.playerId}
                  className="flex items-center justify-between px-3.5 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono-code text-zinc-500">
                      #{entry.rank ?? '-'}
                    </span>
                    <span className="font-medium text-zinc-100">
                      {entry.username}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 font-mono-code">
                    {typeof entry.solveTimeMs === 'number' && (
                      <span className="text-zinc-400">
                        {(entry.solveTimeMs / 1000).toFixed(2)}s
                      </span>
                    )}
                    <span className="text-emerald-400">
                      +{entry.pointsAwarded}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-white/[0.07]">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 2.5, ease: 'linear' }}
                className="h-full bg-[#7C5CFF]"
              />
            </div>

            <button
              type="button"
              onClick={onAdvanceNow}
              className="btn-primary mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-medium"
            >
              <span>{hasNextLevel ? 'Next Level' : 'View Standings'}</span>
              <FastForward className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
