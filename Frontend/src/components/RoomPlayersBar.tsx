import type { Player } from '../types/multiplayer'

interface RoomPlayersBarProps {
  roomCode: string
  players: Player[]
  currentPlayerId: string
  isLocalSimulation: boolean
}

function formatSolveSeconds(ms?: number): string {
  if (typeof ms !== 'number') return ''
  return `${(ms / 1000).toFixed(2)}s`
}

export function RoomPlayersBar({
  roomCode,
  players,
  currentPlayerId,
  isLocalSimulation,
}: RoomPlayersBarProps) {
  return (
    <div className="surface-card flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-xs">
      <div className="flex items-center gap-2.5 text-zinc-400">
        <span className="font-mono-code font-medium text-zinc-200">
          Room {roomCode}
        </span>
        {isLocalSimulation && (
          <span className="text-[11px] text-zinc-500">· Local preview</span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
        {players.map((player) => {
          const isMe = player.id === currentPlayerId
          return (
            <div key={player.id} className="inline-flex items-center gap-2">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  player.status === 'fixed'
                    ? 'bg-emerald-400'
                    : player.status === 'timed_out'
                      ? 'bg-rose-400'
                      : 'bg-zinc-500'
                }`}
              />
              <span
                className={
                  isMe ? 'font-medium text-zinc-100' : 'text-zinc-300'
                }
              >
                {player.username}
                {isMe ? ' (you)' : ''}
              </span>
              <span className="font-mono-code text-[11px] text-zinc-500">
                {player.status === 'fixed'
                  ? formatSolveSeconds(player.solveTimeMs)
                  : player.status === 'timed_out'
                    ? 'timed out'
                    : 'fixing'}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
