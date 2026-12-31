import {
  BUG_BATTLE_LEVELS,
  LEVEL_DURATION_SECONDS,
} from '../data/challengeLevels'
import type {
  BotDifficultyPreset,
  Player,
  PlayerRoundStanding,
  Room,
  RoundResult,
} from '../types/multiplayer'

const USERNAME_STORAGE_KEY = 'devchallenge_username'
const PLAYER_ID_STORAGE_KEY = 'devchallenge_player_id'
const LOCAL_ROOMS_STORAGE_KEY = 'devchallenge_local_rooms_v1'

export class RoomServiceError extends Error {
  readonly code: 'INVALID_CODE' | 'ROOM_NOT_FOUND' | 'REALTIME_NOT_CONFIGURED'

  constructor(
    code: 'INVALID_CODE' | 'ROOM_NOT_FOUND' | 'REALTIME_NOT_CONFIGURED',
    message: string,
  ) {
    super(message)
    this.name = 'RoomServiceError'
    this.code = code
  }
}

export interface CreateRoomParams {
  hostPlayer: { id: string; username: string }
  botPreset?: BotDifficultyPreset
}

export interface JoinRoomParams {
  code: string
  player: { id: string; username: string }
  botPreset?: BotDifficultyPreset
}

export interface RoomService {
  readonly isRealtimeConfigured: boolean
  createRoom(params: CreateRoomParams): Promise<Room>
  joinRoom(params: JoinRoomParams): Promise<Room>
  updateBotPreset(room: Room, preset: BotDifficultyPreset): Room
  startMatch(room: Room): Room
  markPlayerFixed(room: Room, playerId: string, solveTimeMs: number): Room
  finalizeRound(
    room: Room,
    endedReason: 'all_fixed' | 'time_expired',
  ): Room
  advanceToNextLevel(room: Room): Room
}

export function getSavedUsername(): string {
  try {
    return window.localStorage.getItem(USERNAME_STORAGE_KEY) ?? ''
  } catch {
    return ''
  }
}

export function saveUsername(username: string): void {
  try {
    const trimmed = username.trim()
    if (!trimmed) {
      window.localStorage.removeItem(USERNAME_STORAGE_KEY)
      return
    }
    window.localStorage.setItem(USERNAME_STORAGE_KEY, trimmed)
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function clearSavedUsername(): void {
  try {
    window.localStorage.removeItem(USERNAME_STORAGE_KEY)
  } catch {
    // Ignore storage errors
  }
}

export function updateRoomPlayerUsername(
  room: Room,
  playerId: string,
  nextUsername: string,
): Room {
  const trimmed = nextUsername.trim()
  if (!trimmed) return room

  const updated: Room = {
    ...room,
    players: room.players.map((p) =>
      p.id === playerId ? { ...p, username: trimmed } : p,
    ),
    roundHistory: room.roundHistory.map((round) => ({
      ...round,
      standings: round.standings.map((entry) =>
        entry.playerId === playerId ? { ...entry, username: trimmed } : entry,
      ),
    })),
  }
  writeLocalRoom(updated)
  return updated
}

export function getOrCreateLocalPlayerId(): string {
  try {
    const existing = window.localStorage.getItem(PLAYER_ID_STORAGE_KEY)
    if (existing) return existing
    const next = `player-${Math.random().toString(36).slice(2, 10)}`
    window.localStorage.setItem(PLAYER_ID_STORAGE_KEY, next)
    return next
  } catch {
    return `player-${Math.random().toString(36).slice(2, 10)}`
  }
}

export function isValidSixDigitCode(code: string): boolean {
  return /^\d{6}$/.test(code.trim())
}

export function generateSixDigitRoomCode(existingCodes?: Set<string>): string {
  for (let attempt = 0; attempt < 25; attempt++) {
    const code = String(Math.floor(100000 + Math.random() * 900000))
    if (!existingCodes || !existingCodes.has(code)) {
      return code
    }
  }
  return String(Math.floor(100000 + Math.random() * 900000))
}

function readLocalRooms(): Record<string, Room> {
  try {
    const raw = window.localStorage.getItem(LOCAL_ROOMS_STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Record<string, Room>) : {}
  } catch {
    return {}
  }
}

function writeLocalRoom(room: Room): void {
  try {
    const all = readLocalRooms()
    all[room.code] = room
    window.localStorage.setItem(LOCAL_ROOMS_STORAGE_KEY, JSON.stringify(all))
  } catch {
    // Ignore localStorage failures
  }
}

function buildBotPlayers(preset: BotDifficultyPreset): Player[] {
  if (preset === 'none') return []
  const now = Date.now()
  return [
    {
      id: 'bot-nova',
      username: 'Nova_Bot',
      isHost: false,
      isSimulatedBot: true,
      totalPoints: 0,
      totalSolveTimeMs: 0,
      status: 'fixing',
      joinedAt: now + 1,
    },
    {
      id: 'bot-koda',
      username: 'Koda_Bot',
      isHost: false,
      isSimulatedBot: true,
      totalPoints: 0,
      totalSolveTimeMs: 0,
      status: 'fixing',
      joinedAt: now + 2,
    },
  ]
}

/**
 * Generates deterministic-feeling but varied simulated solve times (in ms)
 * so the user can test bots finishing before or after them.
 * Returns null when a simulated bot times out on that level.
 */
export function getSimulatedBotSolveDelayMs(
  botId: string,
  preset: BotDifficultyPreset,
  levelIndex: number,
): number | null {
  if (preset === 'none') return null

  const offset = (levelIndex % 3) * 1400
  if (preset === 'fast') {
    return botId === 'bot-nova' ? 6200 + offset : 9500 + offset
  }
  if (preset === 'balanced') {
    return botId === 'bot-nova' ? 12800 + offset : 21500 + offset
  }
  // 'slow' preset: one finishes late, one occasionally times out
  return botId === 'bot-nova' ? 24500 : null
}

function calculateRankings(
  players: Player[],
  basePoints: number,
): { standings: PlayerRoundStanding[]; updatedPlayers: Player[] } {
  const fixedPlayers = [...players]
    .filter((p) => p.status === 'fixed' && typeof p.solveTimeMs === 'number')
    .sort((a, b) => (a.solveTimeMs ?? Infinity) - (b.solveTimeMs ?? Infinity))

  const timedOutPlayers = players.filter((p) => p.status !== 'fixed')

  const rankById = new Map<string, { rank: number; points: number }>()
  fixedPlayers.forEach((player, idx) => {
    const rank = idx + 1
    const speedBonus = rank === 1 ? 50 : rank === 2 ? 25 : 10
    rankById.set(player.id, { rank, points: basePoints + speedBonus })
  })

  const standings: PlayerRoundStanding[] = [
    ...fixedPlayers.map((p) => {
      const info = rankById.get(p.id)!
      return {
        playerId: p.id,
        username: p.username,
        status: 'fixed' as const,
        solveTimeMs: p.solveTimeMs,
        rank: info.rank,
        pointsAwarded: info.points,
        isSimulatedBot: p.isSimulatedBot,
      }
    }),
    ...timedOutPlayers.map((p) => ({
      playerId: p.id,
      username: p.username,
      status: 'timed_out' as const,
      solveTimeMs: undefined,
      rank: null,
      pointsAwarded: 0,
      isSimulatedBot: p.isSimulatedBot,
    })),
  ]

  const updatedPlayers = players.map((p) => {
    const info = rankById.get(p.id)
    if (!info) {
      return {
        ...p,
        status: 'timed_out' as const,
      }
    }
    return {
      ...p,
      status: 'fixed' as const,
      totalPoints: p.totalPoints + info.points,
      totalSolveTimeMs: p.totalSolveTimeMs + (p.solveTimeMs ?? 0),
    }
  })

  return { standings, updatedPlayers }
}

/**
 * Local simulation room service for testing the 6-digit lobby, 30s countdown,
 * and early auto-advance flow in a single browser without faking cross-device sync.
 */
export const localSimulatedRoomService: RoomService = {
  isRealtimeConfigured: false,

  async createRoom({ hostPlayer, botPreset = 'balanced' }) {
    const existing = new Set(Object.keys(readLocalRooms()))
    const code = generateSixDigitRoomCode(existing)
    const now = Date.now()

    const host: Player = {
      id: hostPlayer.id,
      username: hostPlayer.username.trim(),
      isHost: true,
      isSimulatedBot: false,
      totalPoints: 0,
      totalSolveTimeMs: 0,
      status: 'fixing',
      joinedAt: now,
    }

    const room: Room = {
      code,
      hostId: host.id,
      phase: 'lobby',
      players: [host, ...buildBotPlayers(botPreset)],
      currentLevelIndex: 0,
      levelState: null,
      roundHistory: [],
      mode: 'local_simulation',
      botPreset,
    }

    writeLocalRoom(room)
    return room
  },

  async joinRoom({ code, player, botPreset = 'balanced' }) {
    const cleanCode = code.trim()
    if (!isValidSixDigitCode(cleanCode)) {
      throw new RoomServiceError(
        'INVALID_CODE',
        'Please enter a valid 6-digit numeric room code.',
      )
    }

    const storedRooms = readLocalRooms()
    const existingRoom = storedRooms[cleanCode]

    if (existingRoom) {
      const alreadyInRoom = existingRoom.players.some(
        (p) => p.id === player.id,
      )
      const players = alreadyInRoom
        ? existingRoom.players.map((p) =>
            p.id === player.id ? { ...p, username: player.username.trim() } : p,
          )
        : [
            ...existingRoom.players,
            {
              id: player.id,
              username: player.username.trim(),
              isHost: false,
              isSimulatedBot: false,
              totalPoints: 0,
              totalSolveTimeMs: 0,
              status: 'fixing' as const,
              joinedAt: Date.now(),
            },
          ]

      const updated: Room = { ...existingRoom, players }
      writeLocalRoom(updated)
      return updated
    }

    // Local simulation fallback when joining a 6-digit code not created in this browser:
    // creates a simulated host + bots room on that code clearly flagged as local_simulation.
    const now = Date.now()
    const simulatedHost: Player = {
      id: 'sim-host',
      username: 'Rival_Host',
      isHost: true,
      isSimulatedBot: true,
      totalPoints: 0,
      totalSolveTimeMs: 0,
      status: 'fixing',
      joinedAt: now,
    }

    const joiner: Player = {
      id: player.id,
      username: player.username.trim(),
      isHost: false,
      isSimulatedBot: false,
      totalPoints: 0,
      totalSolveTimeMs: 0,
      status: 'fixing',
      joinedAt: now + 1,
    }

    const effectivePreset = botPreset === 'none' ? 'balanced' : botPreset
    const simRoom: Room = {
      code: cleanCode,
      hostId: simulatedHost.id,
      phase: 'lobby',
      players: [simulatedHost, joiner, ...buildBotPlayers(effectivePreset).slice(0, 1)],
      currentLevelIndex: 0,
      levelState: null,
      roundHistory: [],
      mode: 'local_simulation',
      botPreset: effectivePreset,
    }

    writeLocalRoom(simRoom)
    return simRoom
  },

  updateBotPreset(room, preset) {
    const humanPlayers = room.players.filter((p) => !p.isSimulatedBot)
    const updated: Room = {
      ...room,
      botPreset: preset,
      players: [...humanPlayers, ...buildBotPlayers(preset)],
    }
    writeLocalRoom(updated)
    return updated
  },

  startMatch(room) {
    const firstLevel = BUG_BATTLE_LEVELS[0]
    const now = Date.now()
    const updated: Room = {
      ...room,
      phase: 'playing',
      currentLevelIndex: 0,
      roundHistory: [],
      players: room.players.map((p) => ({
        ...p,
        totalPoints: 0,
        totalSolveTimeMs: 0,
        status: 'fixing',
        solveTimeMs: undefined,
      })),
      levelState: {
        levelIndex: 0,
        totalLevels: BUG_BATTLE_LEVELS.length,
        challengeId: firstLevel.id,
        durationSeconds: LEVEL_DURATION_SECONDS,
        remainingSeconds: LEVEL_DURATION_SECONDS,
        startedAtMs: now,
      },
    }
    writeLocalRoom(updated)
    return updated
  },

  markPlayerFixed(room, playerId, solveTimeMs) {
    if (room.phase !== 'playing') return room
    const updatedPlayers = room.players.map((p) =>
      p.id === playerId && p.status !== 'fixed'
        ? {
            ...p,
            status: 'fixed' as const,
            solveTimeMs: Math.max(100, Math.round(solveTimeMs)),
          }
        : p,
    )

    const updated: Room = {
      ...room,
      players: updatedPlayers,
    }
    writeLocalRoom(updated)
    return updated
  },

  finalizeRound(room, endedReason) {
    const level =
      BUG_BATTLE_LEVELS[room.currentLevelIndex] ?? BUG_BATTLE_LEVELS[0]
    const { standings, updatedPlayers } = calculateRankings(
      room.players,
      level.points,
    )

    const roundResult: RoundResult = {
      levelIndex: room.currentLevelIndex,
      levelTitle: level.title,
      endedReason,
      standings,
      completedAtMs: Date.now(),
    }

    const isLastLevel = room.currentLevelIndex >= BUG_BATTLE_LEVELS.length - 1
    const nextPhase =
      endedReason === 'all_fixed'
        ? 'round_transition'
        : isLastLevel
          ? 'match_finished'
          : 'round_results'

    const updated: Room = {
      ...room,
      phase: nextPhase,
      players: updatedPlayers,
      roundHistory: [...room.roundHistory, roundResult],
      levelState: room.levelState
        ? {
            ...room.levelState,
            remainingSeconds:
              endedReason === 'time_expired'
                ? 0
                : room.levelState.remainingSeconds,
            endedReason,
          }
        : null,
    }
    writeLocalRoom(updated)
    return updated
  },

  advanceToNextLevel(room) {
    const nextIndex = room.currentLevelIndex + 1
    if (nextIndex >= BUG_BATTLE_LEVELS.length) {
      const finished: Room = {
        ...room,
        phase: 'match_finished',
        levelState: null,
      }
      writeLocalRoom(finished)
      return finished
    }

    const nextLevel = BUG_BATTLE_LEVELS[nextIndex]
    const updated: Room = {
      ...room,
      phase: 'playing',
      currentLevelIndex: nextIndex,
      players: room.players.map((p) => ({
        ...p,
        status: 'fixing',
        solveTimeMs: undefined,
      })),
      levelState: {
        levelIndex: nextIndex,
        totalLevels: BUG_BATTLE_LEVELS.length,
        challengeId: nextLevel.id,
        durationSeconds: LEVEL_DURATION_SECONDS,
        remainingSeconds: LEVEL_DURATION_SECONDS,
        startedAtMs: Date.now(),
      },
    }
    writeLocalRoom(updated)
    return updated
  },
}

/**
 * Placeholder factory showing where a WebSocket / Socket.io / Supabase Realtime
 * room client plugs in once VITE_REALTIME_WS_URL is configured.
 */
export function getActiveRoomService(): RoomService {
  return localSimulatedRoomService
}
