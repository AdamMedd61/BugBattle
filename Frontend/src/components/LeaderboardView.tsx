import { ArrowRight, RotateCcw } from 'lucide-react'
import type { Player, RoundResult } from '../types/multiplayer'

interface LeaderboardViewProps {
  mode: 'round' | 'match'
  roomCode?: string
  currentPlayerId: string
  players: Player[]
  latestRound: RoundResult | null
  roundHistory: RoundResult[]
  hasNextLevel: boolean
  onNextLevel?: () => void
  onPlayAgain?: () => void
  onBackToLobby: () => void
}

function formatDuration(ms?: number): string {
  if (typeof ms !== 'number') return '—'
  return `${(ms / 1000).toFixed(2)}s`
}

export function LeaderboardView({
  mode,
  roomCode,
  currentPlayerId,
  players,
  latestRound,
  roundHistory,
  hasNextLevel,
  onNextLevel,
  onPlayAgain,
  onBackToLobby,
}: LeaderboardViewProps) {
  const isMatchOver = mode === 'match'

  const matchStandings = [...players].sort((a, b) => {
    if (b.totalPoints !== a.totalPoints) {
      return b.totalPoints - a.totalPoints
    }
    return a.totalSolveTimeMs - b.totalSolveTimeMs
  })

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 py-2">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="font-mono-code text-xs text-zinc-500">
            {roomCode ? `Room ${roomCode} · ` : ''}
            {isMatchOver
              ? 'Final Standings'
              : `Level ${(latestRound?.levelIndex ?? 0) + 1} Results`}
          </div>
          <h1 className="mt-1 text-xl font-semibold tracking-tight text-zinc-100">
            {isMatchOver
              ? 'Match Leaderboard'
              : latestRound?.endedReason === 'time_expired'
                ? 'Time Expired'
                : 'Round Leaderboard'}
          </h1>
          <p className="mt-0.5 text-xs text-zinc-400">
            {isMatchOver
              ? `${roundHistory.length} level${roundHistory.length === 1 ? '' : 's'} completed · sorted by points and solve time`
              : `Sorted by fastest fix for "${latestRound?.levelTitle ?? 'challenge'}"`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onBackToLobby}
            className="btn-secondary rounded-lg px-3.5 py-2 text-xs font-medium"
          >
            Lobby
          </button>
          {!isMatchOver && hasNextLevel && onNextLevel && (
            <button
              type="button"
              onClick={onNextLevel}
              className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium"
            >
              <span>Next Level</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
          {isMatchOver && onPlayAgain && (
            <button
              type="button"
              onClick={onPlayAgain}
              className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Play Again</span>
            </button>
          )}
        </div>
      </div>

      {/* Rankings Table */}
      <div className="surface-card overflow-x-auto rounded-xl">
        <table className="w-full min-w-[500px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-white/[0.07] text-[11px] font-medium tracking-wide text-zinc-500 uppercase">
              <th className="px-4 py-3">Rank</th>
              <th className="px-4 py-3">Player</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">
                {isMatchOver ? 'Total Time' : 'Solve Time'}
              </th>
              <th className="px-4 py-3 text-right">Points</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {isMatchOver
              ? matchStandings.map((player, index) => {
                  const rank = index + 1
                  const isMe = player.id === currentPlayerId
                  const roleTag = [
                    isMe ? 'you' : null,
                    player.isSimulatedBot ? 'bot' : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')

                  return (
                    <tr
                      key={player.id}
                      className={isMe ? 'bg-white/[0.03]' : undefined}
                    >
                      <td className="font-mono-code px-4 py-3 text-xs font-medium text-zinc-300">
                        #{rank}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-medium text-zinc-100">
                          {player.username}
                        </span>
                        {roleTag && (
                          <span className="ml-2 text-xs text-zinc-500">
                            {roleTag}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <span className="inline-flex items-center gap-1.5 text-zinc-300">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              player.status === 'fixed'
                                ? 'bg-emerald-400'
                                : 'bg-rose-400'
                            }`}
                          />
                          {player.status === 'fixed' ? 'Fixed' : 'Timed out'}
                        </span>
                      </td>
                      <td className="font-mono-code px-4 py-3 text-xs text-zinc-300">
                        {player.totalSolveTimeMs > 0
                          ? formatDuration(player.totalSolveTimeMs)
                          : '—'}
                      </td>
                      <td className="font-mono-code px-4 py-3 text-right text-xs font-medium text-zinc-100">
                        {player.totalPoints} pts
                      </td>
                    </tr>
                  )
                })
              : (latestRound?.standings ?? []).map((entry) => {
                  const isMe = entry.playerId === currentPlayerId
                  const roleTag = [
                    isMe ? 'you' : null,
                    entry.isSimulatedBot ? 'bot' : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')

                  return (
                    <tr
                      key={entry.playerId}
                      className={isMe ? 'bg-white/[0.03]' : undefined}
                    >
                      <td className="font-mono-code px-4 py-3 text-xs font-medium text-zinc-300">
                        {entry.rank ? `#${entry.rank}` : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-medium text-zinc-100">
                          {entry.username}
                        </span>
                        {roleTag && (
                          <span className="ml-2 text-xs text-zinc-500">
                            {roleTag}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <span className="inline-flex items-center gap-1.5 text-zinc-300">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              entry.status === 'fixed'
                                ? 'bg-emerald-400'
                                : 'bg-rose-400'
                            }`}
                          />
                          {entry.status === 'fixed' ? 'Fixed' : 'Timed out'}
                        </span>
                      </td>
                      <td className="font-mono-code px-4 py-3 text-xs text-zinc-300">
                        {formatDuration(entry.solveTimeMs)}
                      </td>
                      <td className="font-mono-code px-4 py-3 text-right text-xs font-medium text-zinc-100">
                        +{entry.pointsAwarded} pts
                      </td>
                    </tr>
                  )
                })}
          </tbody>
        </table>
      </div>

      {isMatchOver && roundHistory.length > 0 && (
        <div className="surface-card overflow-hidden rounded-xl">
          <div className="border-b border-white/[0.07] px-4 py-2.5 text-[11px] font-medium tracking-wide text-zinc-500 uppercase">
            Rounds
          </div>
          <div className="divide-y divide-white/[0.06]">
            {roundHistory.map((round) => {
              const winner = round.standings.find((s) => s.rank === 1)
              return (
                <div
                  key={round.levelIndex}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs"
                >
                  <div>
                    <span className="font-mono-code text-zinc-500">
                      L{round.levelIndex + 1}
                    </span>{' '}
                    <span className="font-medium text-zinc-200">
                      {round.levelTitle}
                    </span>
                  </div>
                  <div className="font-mono-code text-zinc-400">
                    {winner
                      ? `${winner.username} (${formatDuration(winner.solveTimeMs)})`
                      : 'No fixes'}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
