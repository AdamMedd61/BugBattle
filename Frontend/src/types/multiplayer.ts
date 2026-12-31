import type { ChallengeDetail } from './challenge'

export type PlayerStatus = 'fixing' | 'fixed' | 'timed_out'

export type RoomPhase =
  | 'lobby'
  | 'playing'
  | 'round_transition'
  | 'round_results'
  | 'match_finished'

export type BotDifficultyPreset = 'balanced' | 'fast' | 'slow' | 'none'

export interface Player {
  id: string
  username: string
  isHost: boolean
  isSimulatedBot?: boolean
  totalPoints: number
  totalSolveTimeMs: number
  status: PlayerStatus
  solveTimeMs?: number
  joinedAt: number
}

export interface LevelState {
  levelIndex: number
  totalLevels: number
  challengeId: string
  durationSeconds: number
  remainingSeconds: number
  startedAtMs: number
  endedReason?: 'all_fixed' | 'time_expired'
}

export interface PlayerRoundStanding {
  playerId: string
  username: string
  status: PlayerStatus
  solveTimeMs?: number
  rank: number | null
  pointsAwarded: number
  isSimulatedBot?: boolean
}

export interface RoundResult {
  levelIndex: number
  levelTitle: string
  endedReason: 'all_fixed' | 'time_expired'
  standings: PlayerRoundStanding[]
  completedAtMs: number
}

export interface Room {
  code: string
  hostId: string
  phase: RoomPhase
  players: Player[]
  currentLevelIndex: number
  levelState: LevelState | null
  roundHistory: RoundResult[]
  mode: 'local_simulation' | 'realtime_backend'
  botPreset: BotDifficultyPreset
}

export interface ChallengeTestCaseSpec {
  id: string
  name: string
  args: unknown[]
  expected: unknown
}

export interface BugBattleLevel extends ChallengeDetail {
  levelNumber: number
  functionName: string
  bugHint: string
  testCases: ChallengeTestCaseSpec[]
}
