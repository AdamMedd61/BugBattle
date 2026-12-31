import { useCallback, useEffect, useMemo, useState } from 'react'
import { BarChart3, Settings, Trophy } from 'lucide-react'
import { GameBackground } from './GameBackground'
import { ChallengeHeader } from './components/ChallengeHeader'
import { CodeEditor } from './components/CodeEditor'
import { ConstraintsCard } from './components/ConstraintsCard'
import { DevPreviewBar } from './components/DevPreviewBar'
import { ErrorModal } from './components/ErrorModal'
import { ExamplesCard } from './components/ExamplesCard'
import { LeaderboardView } from './components/LeaderboardView'
import { RoomLobby } from './components/RoomLobby'
import { RoomPlayersBar } from './components/RoomPlayersBar'
import { RoundTransitionOverlay } from './components/RoundTransitionOverlay'
import { Sidebar } from './components/Sidebar'
import { SuccessModal } from './components/SuccessModal'
import { TechnicalErrorBanner } from './components/TechnicalErrorBanner'
import { TestResultsPanel } from './components/TestResultsPanel'
import { TopBar } from './components/TopBar'
import { UsernameEntry } from './components/UsernameEntry'
import {
  BUG_BATTLE_LEVELS,
  LEVEL_DURATION_SECONDS,
} from './data/challengeLevels'
import {
  DEV_PREVIEW_TEST_RESULTS,
  INITIAL_CHALLENGE,
} from './data/sampleChallenge'
import { BackendServiceError, challengeApi } from './services/challengeApi'
import {
  runLocalSandboxCode,
  submitLocalSandboxSolution,
} from './services/localSandboxRunner'
import {
  clearSavedUsername,
  getActiveRoomService,
  getOrCreateLocalPlayerId,
  getSavedUsername,
  getSimulatedBotSolveDelayMs,
  RoomServiceError,
  saveUsername,
  updateRoomPlayerUsername,
} from './services/roomService'
import type {
  EditorFileTab,
  EditorTheme,
  NavSection,
  PreviewMode,
  TechnicalErrorState,
  TestCaseResult,
} from './types/challenge'
import type {
  BotDifficultyPreset,
  BugBattleLevel,
  Room,
} from './types/multiplayer'

const EXTRA_FILENAMES = ['helper.js', 'utils.js', 'scratch.js']

export function App() {
  const roomService = useMemo(() => getActiveRoomService(), [])
  const [playerId] = useState<string>(() => getOrCreateLocalPlayerId())
  const [username, setUsername] = useState<string>(() => getSavedUsername())

  const [activeSection, setActiveSection] = useState<NavSection>('challenges')
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isSoloPractice, setIsSoloPractice] = useState(false)

  // Multiplayer room state
  const [room, setRoom] = useState<Room | null>(null)
  const [joinError, setJoinError] = useState<string | null>(null)

  const currentLevel: BugBattleLevel | null = useMemo(() => {
    if (!room) return null
    return BUG_BATTLE_LEVELS[room.currentLevelIndex] ?? BUG_BATTLE_LEVELS[0]
  }, [room])

  const activeChallenge = isSoloPractice
    ? INITIAL_CHALLENGE
    : (currentLevel ?? BUG_BATTLE_LEVELS[0])

  // Editor state
  const [files, setFiles] = useState<EditorFileTab[]>(
    INITIAL_CHALLENGE.starterFiles,
  )
  const [activeFileId, setActiveFileId] = useState<string>(
    INITIAL_CHALLENGE.starterFiles[0].id,
  )
  const [editorTheme, setEditorTheme] = useState<EditorTheme>('dark')

  // Execution & submission state
  const [isRunning, setIsRunning] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [testResults, setTestResults] = useState<TestCaseResult[]>(
    DEV_PREVIEW_TEST_RESULTS.idle,
  )
  const [resultsSource, setResultsSource] = useState<'live' | 'preview' | 'idle'>(
    'idle',
  )
  const [technicalError, setTechnicalError] =
    useState<TechnicalErrorState | null>(null)

  // Result modal state
  const [successModalOpen, setSuccessModalOpen] = useState(false)
  const [earnedPoints, setEarnedPoints] = useState(INITIAL_CHALLENGE.points)
  const [errorModalOpen, setErrorModalOpen] = useState(false)
  const [errorSubtitle, setErrorSubtitle] = useState(
    'Check your logic and try again.',
  )
  const [isModalPreview, setIsModalPreview] = useState(false)

  // Frontend-only UI preview selector (used in Solo Practice)
  const [previewMode, setPreviewMode] = useState<PreviewMode>('live')

  const loadChallengeIntoEditor = useCallback(
    (starterFiles: EditorFileTab[]) => {
      setFiles(starterFiles.map((file) => ({ ...file })))
      setActiveFileId(starterFiles[0].id)
      setTestResults(DEV_PREVIEW_TEST_RESULTS.idle)
      setResultsSource('idle')
      setTechnicalError(null)
      setSuccessModalOpen(false)
      setErrorModalOpen(false)
    },
    [],
  )

  const handleSaveUsername = (nextUsername: string) => {
    const trimmed = nextUsername.trim()
    saveUsername(trimmed)
    setUsername(trimmed)
    setRoom((prev) =>
      prev ? updateRoomPlayerUsername(prev, playerId, trimmed) : prev,
    )
  }

  const handleClearUsername = () => {
    clearSavedUsername()
    setRoom(null)
    setIsSoloPractice(false)
    setUsername('')
    setActiveSection('challenges')
  }

  // Create & Join 6-digit room handlers
  const handleCreateRoom = async () => {
    setJoinError(null)
    const created = await roomService.createRoom({
      hostPlayer: { id: playerId, username },
      botPreset: 'balanced',
    })
    setIsSoloPractice(false)
    setRoom(created)
    setActiveSection('challenges')
  }

  const handleJoinRoom = async (code: string) => {
    setJoinError(null)
    try {
      const joined = await roomService.joinRoom({
        code,
        player: { id: playerId, username },
        botPreset: 'balanced',
      })
      setIsSoloPractice(false)
      setRoom(joined)
      setActiveSection('challenges')
    } catch (err) {
      if (err instanceof RoomServiceError) {
        setJoinError(err.message)
      } else {
        setJoinError('Unable to join room.')
      }
    }
  }

  const handleChangeBotPreset = (preset: BotDifficultyPreset) => {
    setRoom((prev) => (prev ? roomService.updateBotPreset(prev, preset) : prev))
  }

  const handleStartChallenge = () => {
    if (!room) return
    const started = roomService.startMatch(room)
    setRoom(started)
    loadChallengeIntoEditor(BUG_BATTLE_LEVELS[0].starterFiles)
  }

  const handleLeaveRoom = () => {
    setRoom(null)
    setJoinError(null)
    setSuccessModalOpen(false)
    setErrorModalOpen(false)
  }

  const handleEnterSoloPractice = () => {
    setRoom(null)
    setIsSoloPractice(true)
    setActiveSection('challenges')
    loadChallengeIntoEditor(INITIAL_CHALLENGE.starterFiles)
  }

  const handleAdvanceLevel = useCallback(() => {
    setRoom((prev) => {
      if (!prev) return prev
      const nextRoom = roomService.advanceToNextLevel(prev)
      if (nextRoom.phase === 'playing') {
        const nextLevel =
          BUG_BATTLE_LEVELS[nextRoom.currentLevelIndex] ??
          BUG_BATTLE_LEVELS[0]
        loadChallengeIntoEditor(nextLevel.starterFiles)
      }
      return nextRoom
    })
  }, [loadChallengeIntoEditor, roomService])

  // 1-second 30s level countdown timer
  const roomPhase = room?.phase
  const levelIndex = room?.currentLevelIndex ?? 0
  const levelStartedAtMs = room?.levelState?.startedAtMs

  useEffect(() => {
    if (roomPhase !== 'playing' || !levelStartedAtMs) return

    const interval = window.setInterval(() => {
      setRoom((prev) => {
        if (!prev || prev.phase !== 'playing' || !prev.levelState) return prev
        const elapsedSeconds = Math.floor(
          (Date.now() - prev.levelState.startedAtMs) / 1000,
        )
        const nextRemaining = Math.max(
          0,
          LEVEL_DURATION_SECONDS - elapsedSeconds,
        )

        if (nextRemaining === 0) {
          return roomService.finalizeRound(prev, 'time_expired')
        }

        if (nextRemaining === prev.levelState.remainingSeconds) {
          return prev
        }

        return {
          ...prev,
          levelState: {
            ...prev.levelState,
            remainingSeconds: nextRemaining,
          },
        }
      })
    }, 250)

    return () => window.clearInterval(interval)
  }, [roomPhase, levelIndex, levelStartedAtMs, roomService])

  // Simulated bot completion timers during active multiplayer rounds
  const botPreset = room?.botPreset ?? 'none'
  useEffect(() => {
    if (roomPhase !== 'playing' || !room) return

    const bots = room.players.filter((p) => p.isSimulatedBot)
    const timers: number[] = []

    bots.forEach((bot) => {
      const delayMs = getSimulatedBotSolveDelayMs(bot.id, botPreset, levelIndex)
      if (delayMs === null) return

      const timer = window.setTimeout(() => {
        setRoom((prev) => {
          if (!prev || prev.phase !== 'playing') return prev
          const updated = roomService.markPlayerFixed(prev, bot.id, delayMs)
          const everyoneDone = updated.players.every(
            (p) => p.status === 'fixed',
          )
          return everyoneDone
            ? roomService.finalizeRound(updated, 'all_fixed')
            : updated
        })
      }, delayMs)

      timers.push(timer)
    })

    return () => {
      timers.forEach((t) => window.clearTimeout(t))
    }
    // Intentionally keyed on round start (roomPhase, levelIndex, levelStartedAtMs, botPreset)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomPhase, levelIndex, levelStartedAtMs, botPreset, roomService])

  // 2.5s brief transition indicator before advancing to next level
  useEffect(() => {
    if (roomPhase !== 'round_transition') return
    const timer = window.setTimeout(() => {
      handleAdvanceLevel()
    }, 2500)
    return () => window.clearTimeout(timer)
  }, [roomPhase, handleAdvanceLevel])

  // Editor handlers
  const handleChangeFileContent = (fileId: string, content: string) => {
    setFiles((prev) =>
      prev.map((file) => (file.id === fileId ? { ...file, content } : file)),
    )
  }

  const handleAddFile = () => {
    const usedNames = new Set(files.map((f) => f.filename))
    const nextName =
      EXTRA_FILENAMES.find((name) => !usedNames.has(name)) ??
      `file-${files.length + 1}.js`
    const newId = `tab-${Date.now()}`
    const newTab: EditorFileTab = {
      id: newId,
      filename: nextName,
      language: 'javascript',
      content: `// ${nextName}\n`,
    }
    setFiles((prev) => [...prev, newTab])
    setActiveFileId(newId)
  }

  const handleCloseFile = (fileId: string) => {
    setFiles((prev) => {
      const next = prev.filter((file) => file.id !== fileId)
      if (activeFileId === fileId && next.length > 0) {
        setActiveFileId(next[0].id)
      }
      return next
    })
  }

  const handleBackendError = (err: unknown) => {
    if (err instanceof BackendServiceError) {
      setTechnicalError({
        kind: err.kind,
        title:
          err.kind === 'backend_not_configured'
            ? 'Backend Not Connected'
            : err.kind === 'server_error'
              ? 'Execution Service Error'
              : 'Network Connection Error',
        message: err.message,
        statusCode: err.statusCode,
      })
      return
    }

    setTechnicalError({
      kind: 'network_error',
      title: 'Unexpected Technical Error',
      message:
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred while contacting the execution service.',
    })
  }

  const handleRun = async () => {
    setPreviewMode('live')
    setTechnicalError(null)
    setIsRunning(true)
    setTestResults(DEV_PREVIEW_TEST_RESULTS.running)
    setResultsSource('live')

    const activeFile =
      files.find((file) => file.id === activeFileId) ?? files[0]
    const mainFile = files.find((file) => file.id === 'main-js') ?? activeFile
    const executionTarget =
      !isSoloPractice && currentLevel
        ? {
            functionName: currentLevel.functionName,
            testCases: currentLevel.testCases,
          }
        : undefined

    try {
      const response = challengeApi.isConfigured()
        ? await challengeApi.runCode({
            challengeId: activeChallenge.id,
            language: activeFile.language,
            files: files.map((file) => ({
              filename: file.filename,
              content: file.content,
            })),
          })
        : await runLocalSandboxCode(mainFile.content, executionTarget)

      setTestResults(response.testResults)
      setResultsSource('live')

      if (!response.compiled && response.compileError) {
        setTechnicalError({
          kind: 'server_error',
          title: 'Compilation Error',
          message: response.compileError,
        })
      }
    } catch (err) {
      setTestResults(DEV_PREVIEW_TEST_RESULTS.idle)
      setResultsSource('idle')
      handleBackendError(err)
    } finally {
      setIsRunning(false)
    }
  }

  const handleSubmit = async () => {
    setPreviewMode('live')
    setTechnicalError(null)
    setIsSubmitting(true)
    setTestResults(DEV_PREVIEW_TEST_RESULTS.running)
    setResultsSource('live')

    const activeFile =
      files.find((file) => file.id === activeFileId) ?? files[0]
    const mainFile = files.find((file) => file.id === 'main-js') ?? activeFile
    const executionTarget =
      !isSoloPractice && currentLevel
        ? {
            functionName: currentLevel.functionName,
            testCases: currentLevel.testCases,
          }
        : undefined

    try {
      const response = challengeApi.isConfigured()
        ? await challengeApi.submitSolution({
            challengeId: activeChallenge.id,
            language: activeFile.language,
            files: files.map((file) => ({
              filename: file.filename,
              content: file.content,
            })),
          })
        : await submitLocalSandboxSolution(
            mainFile.content,
            activeChallenge.points,
            executionTarget,
          )

      setTestResults(response.testResults)
      setResultsSource('live')
      setIsModalPreview(false)

      if (response.verdict === 'accepted') {
        if (!isSoloPractice && room?.phase === 'playing' && room.levelState) {
          const solveTimeMs = Date.now() - room.levelState.startedAtMs
          const updatedRoom = roomService.markPlayerFixed(
            room,
            playerId,
            solveTimeMs,
          )
          const everyoneDone = updatedRoom.players.every(
            (p) => p.status === 'fixed',
          )

          if (everyoneDone) {
            setSuccessModalOpen(false)
            setErrorModalOpen(false)
            setRoom(roomService.finalizeRound(updatedRoom, 'all_fixed'))
          } else {
            setRoom(updatedRoom)
            setEarnedPoints(response.pointsEarned)
            setSuccessModalOpen(true)
          }
        } else {
          setEarnedPoints(response.pointsEarned)
          setSuccessModalOpen(true)
        }
      } else {
        setErrorSubtitle(
          response.feedbackMessage ?? 'Check your logic and try again.',
        )
        setErrorModalOpen(true)
      }
    } catch (err) {
      setTestResults(DEV_PREVIEW_TEST_RESULTS.idle)
      setResultsSource('idle')
      handleBackendError(err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSelectPreviewMode = (mode: PreviewMode) => {
    setPreviewMode(mode)
    setSuccessModalOpen(false)
    setErrorModalOpen(false)
    setTechnicalError(null)

    switch (mode) {
      case 'live':
        setIsRunning(false)
        setTestResults(DEV_PREVIEW_TEST_RESULTS.idle)
        setResultsSource('idle')
        break
      case 'preview_running':
        setIsRunning(true)
        setTestResults(DEV_PREVIEW_TEST_RESULTS.running)
        setResultsSource('preview')
        break
      case 'preview_passed':
        setIsRunning(false)
        setTestResults(DEV_PREVIEW_TEST_RESULTS.passed)
        setResultsSource('preview')
        break
      case 'preview_failed':
        setIsRunning(false)
        setTestResults(DEV_PREVIEW_TEST_RESULTS.failed)
        setResultsSource('preview')
        break
      case 'preview_success_modal':
        setIsRunning(false)
        setTestResults(DEV_PREVIEW_TEST_RESULTS.passed)
        setResultsSource('preview')
        setEarnedPoints(activeChallenge.points)
        setIsModalPreview(true)
        setSuccessModalOpen(true)
        break
      case 'preview_error_modal':
        setIsRunning(false)
        setTestResults(DEV_PREVIEW_TEST_RESULTS.failed)
        setResultsSource('preview')
        setErrorSubtitle('Check your logic and try again.')
        setIsModalPreview(true)
        setErrorModalOpen(true)
        break
      case 'preview_technical_error':
        setIsRunning(false)
        setTestResults(DEV_PREVIEW_TEST_RESULTS.idle)
        setResultsSource('idle')
        setTechnicalError({
          kind: 'network_error',
          title: 'Execution Service Unreachable (UI Preview)',
          message:
            'Technical errors are displayed here without triggering the incorrect-solution robot modal.',
          statusCode: 503,
        })
        break
    }
  }

  const latestRound =
    room && room.roundHistory.length > 0
      ? room.roundHistory[room.roundHistory.length - 1]
      : null
  const hasNextLevel = room
    ? room.currentLevelIndex < BUG_BATTLE_LEVELS.length - 1
    : false
  const nextLevelTitle =
    room && hasNextLevel
      ? BUG_BATTLE_LEVELS[room.currentLevelIndex + 1]?.title
      : undefined

  const renderMainContent = () => {
    if (!username) {
      return (
        <UsernameEntry
          initialUsername=""
          onSubmitUsername={handleSaveUsername}
        />
      )
    }

    if (activeSection === 'leaderboard') {
      if (!room || (room.roundHistory.length === 0 && room.players.length === 0)) {
        return (
          <SectionPlaceholder
            section="leaderboard"
            onReturnToChallenge={() => setActiveSection('challenges')}
          />
        )
      }
      return (
        <LeaderboardView
          mode={room.phase === 'match_finished' ? 'match' : 'round'}
          roomCode={room.code}
          currentPlayerId={playerId}
          players={room.players}
          latestRound={latestRound}
          roundHistory={room.roundHistory}
          hasNextLevel={hasNextLevel}
          onNextLevel={
            room.phase === 'round_results' ? handleAdvanceLevel : undefined
          }
          onPlayAgain={handleStartChallenge}
          onBackToLobby={() => {
            setRoom(null)
            setActiveSection('challenges')
          }}
        />
      )
    }

    if (activeSection !== 'challenges') {
      return (
        <SectionPlaceholder
          section={activeSection}
          onReturnToChallenge={() => setActiveSection('challenges')}
        />
      )
    }

    // Multiplayer Match Active or Round Results / Match Finished
    if (!isSoloPractice) {
      if (!room || room.phase === 'lobby') {
        return (
          <RoomLobby
            username={username}
            room={room}
            isRealtimeConfigured={roomService.isRealtimeConfigured}
            joinError={joinError}
            onCreateRoom={handleCreateRoom}
            onJoinRoom={handleJoinRoom}
            onChangeBotPreset={handleChangeBotPreset}
            onStartChallenge={handleStartChallenge}
            onLeaveRoom={handleLeaveRoom}
            onSoloPractice={handleEnterSoloPractice}
            onClearJoinError={() => setJoinError(null)}
          />
        )
      }

      if (room.phase === 'round_results' || room.phase === 'match_finished') {
        return (
          <LeaderboardView
            mode={room.phase === 'match_finished' ? 'match' : 'round'}
            roomCode={room.code}
            currentPlayerId={playerId}
            players={room.players}
            latestRound={latestRound}
            roundHistory={room.roundHistory}
            hasNextLevel={hasNextLevel}
            onNextLevel={handleAdvanceLevel}
            onPlayAgain={handleStartChallenge}
            onBackToLobby={handleLeaveRoom}
          />
        )
      }
    }

    // Active Coding Challenge Workspace (Multiplayer Round OR Solo Practice)
    const inMultiplayerRound = Boolean(!isSoloPractice && room && currentLevel)

    return (
      <>
        <ChallengeHeader
          title={activeChallenge.title}
          description={activeChallenge.description}
          difficulty={activeChallenge.difficulty}
          points={activeChallenge.points}
          levelLabel={
            inMultiplayerRound && room
              ? `Level ${room.currentLevelIndex + 1} / ${BUG_BATTLE_LEVELS.length}`
              : undefined
          }
          remainingSeconds={
            inMultiplayerRound ? room?.levelState?.remainingSeconds : undefined
          }
          durationSeconds={LEVEL_DURATION_SECONDS}
        />

        {inMultiplayerRound && room && (
          <RoomPlayersBar
            roomCode={room.code}
            players={room.players}
            currentPlayerId={playerId}
            isLocalSimulation={room.mode === 'local_simulation'}
          />
        )}

        <TechnicalErrorBanner
          error={technicalError}
          onDismiss={() => setTechnicalError(null)}
        />

        {/* Primary 3-Column Challenge Workspace */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* Left Column: Examples & Constraints */}
          <div className="flex flex-col gap-5 xl:col-span-3">
            <ExamplesCard examples={activeChallenge.examples} />
            <ConstraintsCard constraints={activeChallenge.constraints} />
          </div>

          {/* Center Column: Interactive Code Editor + Run/Submit */}
          <div className="xl:col-span-6">
            <CodeEditor
              files={files}
              activeFileId={activeFileId}
              theme={editorTheme}
              isRunning={isRunning}
              isSubmitting={isSubmitting}
              onSelectFile={setActiveFileId}
              onChangeFileContent={handleChangeFileContent}
              onAddFile={handleAddFile}
              onCloseFile={handleCloseFile}
              onToggleTheme={setEditorTheme}
              onRun={handleRun}
              onSubmit={handleSubmit}
            />
          </div>

          {/* Right Column: Test Results Panel */}
          <div className="xl:col-span-3">
            <TestResultsPanel
              results={testResults}
              sourceLabel={resultsSource}
            />
          </div>
        </div>

        {isSoloPractice && (
          <DevPreviewBar
            activeMode={previewMode}
            onSelectMode={handleSelectPreviewMode}
          />
        )}
      </>
    )
  }

  return (
    <div className="relative min-h-screen w-full bg-[#0B0D12] text-zinc-100">
      <GameBackground />

      {/* Main Application Shell */}
      <div className="relative z-10 flex min-h-screen w-full">
        <Sidebar
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          isMobileOpen={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
        />

        <main className="flex min-w-0 flex-1 flex-col gap-5 px-4 py-4 sm:px-7 sm:py-5">
          <TopBar
            username={username || 'Guest'}
            hasSavedUsername={username.trim().length > 0}
            backLabel={
              isSoloPractice
                ? 'Lobby'
                : room && room.phase !== 'lobby'
                  ? 'Leave Match'
                  : 'Lobby'
            }
            onBack={() => {
              if (isSoloPractice) {
                setIsSoloPractice(false)
                setActiveSection('challenges')
              } else if (room) {
                handleLeaveRoom()
                setActiveSection('challenges')
              } else {
                setActiveSection('challenges')
              }
            }}
            onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
            onUpdateUsername={handleSaveUsername}
            onOpenSettings={() => setActiveSection('settings')}
            onClearUsername={handleClearUsername}
          />

          {renderMainContent()}
        </main>
      </div>

      {/* Early-Finish 2.5s Transition Overlay */}
      <RoundTransitionOverlay
        isOpen={room?.phase === 'round_transition'}
        roundResult={latestRound}
        hasNextLevel={hasNextLevel}
        nextLevelTitle={nextLevelTitle}
        onAdvanceNow={handleAdvanceLevel}
      />

      {/* Success & Error Animated Robot Modals */}
      <SuccessModal
        isOpen={
          successModalOpen &&
          room?.phase !== 'round_transition' &&
          room?.phase !== 'round_results' &&
          room?.phase !== 'match_finished'
        }
        pointsEarned={earnedPoints}
        isPreview={isModalPreview}
        onContinue={() => setSuccessModalOpen(false)}
        onClose={() => setSuccessModalOpen(false)}
      />

      <ErrorModal
        isOpen={
          errorModalOpen &&
          room?.phase !== 'round_transition' &&
          room?.phase !== 'round_results' &&
          room?.phase !== 'match_finished'
        }
        subtitle={errorSubtitle}
        isPreview={isModalPreview}
        onTryAgain={() => setErrorModalOpen(false)}
        onClose={() => setErrorModalOpen(false)}
      />
    </div>
  )
}

function SectionPlaceholder({
  section,
  onReturnToChallenge,
}: {
  section: Exclude<NavSection, 'challenges'>
  onReturnToChallenge: () => void
}) {
  const meta = {
    progress: {
      title: 'My Progress',
      description:
        'Solved challenges, XP history, and streak metrics will appear here once connected to the backend.',
      icon: BarChart3,
    },
    leaderboard: {
      title: 'Leaderboard',
      description:
        'Create or join a room and complete a round to view rankings sorted by solve time.',
      icon: Trophy,
    },
    settings: {
      title: 'Settings',
      description:
        'Editor preferences and account configuration will live here.',
      icon: Settings,
    },
  }[section]

  const Icon = meta.icon

  return (
    <div className="surface-card mx-auto my-auto flex w-full max-w-md flex-col items-start rounded-xl p-6">
      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.06] text-zinc-300">
        <Icon className="h-4 w-4" />
      </div>
      <h2 className="text-base font-semibold text-zinc-100">{meta.title}</h2>
      <p className="mt-1 text-xs leading-relaxed text-zinc-400">
        {meta.description}
      </p>
      <button
        type="button"
        onClick={onReturnToChallenge}
        className="btn-primary mt-5 rounded-lg px-4 py-2 text-xs font-medium"
      >
        Back to Lobby
      </button>
    </div>
  )
}

export default App
