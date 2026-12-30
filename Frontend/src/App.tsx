import { useState } from 'react'
import { BarChart3, Crown, Settings, Sparkles } from 'lucide-react'
import { BackgroundEffects } from './components/BackgroundEffects'
import { ChallengeHeader } from './components/ChallengeHeader'
import { CodeEditor } from './components/CodeEditor'
import { ConstraintsCard } from './components/ConstraintsCard'
import { DevPreviewBar } from './components/DevPreviewBar'
import { ErrorModal } from './components/ErrorModal'
import { ExamplesCard } from './components/ExamplesCard'
import { Sidebar } from './components/Sidebar'
import { SuccessModal } from './components/SuccessModal'
import { TechnicalErrorBanner } from './components/TechnicalErrorBanner'
import { TestResultsPanel } from './components/TestResultsPanel'
import { TopBar } from './components/TopBar'
import {
  DEV_PREVIEW_TEST_RESULTS,
  INITIAL_CHALLENGE,
} from './data/sampleChallenge'
import { BackendServiceError, challengeApi } from './services/challengeApi'
import {
  runLocalSandboxCode,
  submitLocalSandboxSolution,
} from './services/localSandboxRunner'
import type {
  EditorFileTab,
  EditorTheme,
  NavSection,
  PreviewMode,
  TechnicalErrorState,
  TestCaseResult,
} from './types/challenge'

const EXTRA_FILENAMES = ['helper.js', 'utils.js', 'scratch.js']

export function App() {
  const challenge = INITIAL_CHALLENGE

  const [activeSection, setActiveSection] = useState<NavSection>('challenges')
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  // Editor state
  const [files, setFiles] = useState<EditorFileTab[]>(challenge.starterFiles)
  const [activeFileId, setActiveFileId] = useState<string>(
    challenge.starterFiles[0].id,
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
  const [earnedPoints, setEarnedPoints] = useState(challenge.points)
  const [errorModalOpen, setErrorModalOpen] = useState(false)
  const [errorSubtitle, setErrorSubtitle] = useState(
    'Check your logic and try again.',
  )
  const [isModalPreview, setIsModalPreview] = useState(false)

  // Frontend-only UI preview selector
  const [previewMode, setPreviewMode] = useState<PreviewMode>('live')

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

    try {
      const response = challengeApi.isConfigured()
        ? await challengeApi.runCode({
            challengeId: challenge.id,
            language: activeFile.language,
            files: files.map((file) => ({
              filename: file.filename,
              content: file.content,
            })),
          })
        : await runLocalSandboxCode(mainFile.content)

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

    try {
      const response = challengeApi.isConfigured()
        ? await challengeApi.submitSolution({
            challengeId: challenge.id,
            language: activeFile.language,
            files: files.map((file) => ({
              filename: file.filename,
              content: file.content,
            })),
          })
        : await submitLocalSandboxSolution(mainFile.content, challenge.points)

      setTestResults(response.testResults)
      setResultsSource('live')
      setIsModalPreview(false)

      if (response.verdict === 'accepted') {
        setEarnedPoints(response.pointsEarned)
        setSuccessModalOpen(true)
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
        setEarnedPoints(challenge.points)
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

  return (
    <div className="relative min-h-screen w-full text-slate-100">
      <BackgroundEffects />

      {/* Main Framed Application Shell */}
      <div className="relative z-10 mx-auto flex min-h-screen max-w-[1440px] flex-col lg:p-4">
        <div className="flex flex-1 overflow-hidden border border-indigo-400/20 bg-[#0A0E27]/70 shadow-[0_30px_90px_-20px_rgba(76,29,149,0.5)] backdrop-blur-2xl lg:rounded-3xl">
          <Sidebar
            activeSection={activeSection}
            onSelectSection={setActiveSection}
            isMobileOpen={isMobileMenuOpen}
            onCloseMobile={() => setIsMobileMenuOpen(false)}
          />

          <main className="flex min-w-0 flex-1 flex-col gap-5 p-4 sm:p-6">
            <TopBar
              username="Sadik"
              hasUnreadNotifications
              onBack={() => setActiveSection('challenges')}
              onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
            />

            {activeSection === 'challenges' ? (
              <>
                <ChallengeHeader
                  title={challenge.title}
                  description={challenge.description}
                  difficulty={challenge.difficulty}
                  points={challenge.points}
                />

                <TechnicalErrorBanner
                  error={technicalError}
                  onDismiss={() => setTechnicalError(null)}
                />

                {/* Primary 3-Column Challenge Workspace */}
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
                  {/* Left Column: Examples & Constraints */}
                  <div className="flex flex-col gap-5 xl:col-span-3">
                    <ExamplesCard examples={challenge.examples} />
                    <ConstraintsCard constraints={challenge.constraints} />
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

                {/* Clearly separated frontend-only UI state preview controls */}
                <DevPreviewBar
                  activeMode={previewMode}
                  onSelectMode={handleSelectPreviewMode}
                />
              </>
            ) : (
              <SectionPlaceholder
                section={activeSection}
                onReturnToChallenge={() => setActiveSection('challenges')}
              />
            )}
          </main>
        </div>
      </div>

      {/* Success & Error Animated Robot Modals */}
      <SuccessModal
        isOpen={successModalOpen}
        pointsEarned={earnedPoints}
        isPreview={isModalPreview}
        onContinue={() => setSuccessModalOpen(false)}
        onClose={() => setSuccessModalOpen(false)}
      />

      <ErrorModal
        isOpen={errorModalOpen}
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
        'Your solved challenges, XP history, and streak metrics will appear here once connected to the backend API.',
      icon: BarChart3,
    },
    leaderboard: {
      title: 'Leaderboard',
      description:
        'Global and seasonal rankings will load here once the leaderboard endpoint is connected.',
      icon: Crown,
    },
    settings: {
      title: 'Settings',
      description:
        'Editor preferences, keyboard bindings, and account configuration will live here.',
      icon: Settings,
    },
  }[section]

  const Icon = meta.icon

  return (
    <div className="glass-card flex flex-1 flex-col items-center justify-center rounded-2xl p-10 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/20 text-violet-300 ring-1 ring-violet-400/30">
        <Icon className="h-7 w-7" />
      </div>
      <h2 className="text-xl font-bold text-white">{meta.title}</h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-300/80">
        {meta.description}
      </p>
      <button
        type="button"
        onClick={onReturnToChallenge}
        className="neon-submit-btn mt-6 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
      >
        <Sparkles className="h-4 w-4" />
        <span>Back to Coding Challenge</span>
      </button>
    </div>
  )
}

export default App
