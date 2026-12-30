export type Difficulty = 'Easy' | 'Medium' | 'Hard'

export type NavSection = 'challenges' | 'progress' | 'leaderboard' | 'settings'

export type EditorTheme = 'dark' | 'light'

export type TestCaseStatus = 'idle' | 'running' | 'passed' | 'failed'

export interface ChallengeExample {
  id: string
  input: string
  output: string
  explanation?: string
}

export interface EditorFileTab {
  id: string
  filename: string
  language: 'javascript' | 'typescript' | 'python'
  content: string
  isReadOnly?: boolean
}

export interface ChallengeDetail {
  id: string
  slug: string
  title: string
  description: string
  difficulty: Difficulty
  points: number
  examples: ChallengeExample[]
  constraints: string[]
  starterFiles: EditorFileTab[]
  testCaseLabels: string[]
}

export interface TestCaseResult {
  id: string
  name: string
  status: TestCaseStatus
  runtimeMs?: number
  input?: string
  expectedOutput?: string
  actualOutput?: string
  errorMessage?: string
}

export interface RunCodeRequest {
  challengeId: string
  language: EditorFileTab['language']
  files: Array<{
    filename: string
    content: string
  }>
}

export interface RunCodeResponse {
  executionId: string
  compiled: boolean
  compileError?: string
  testResults: TestCaseResult[]
  source: 'backend' | 'local-sandbox'
}

export type SubmissionVerdict =
  | 'accepted'
  | 'wrong_answer'
  | 'runtime_error'
  | 'time_limit_exceeded'

export interface SubmitSolutionRequest {
  challengeId: string
  language: EditorFileTab['language']
  files: Array<{
    filename: string
    content: string
  }>
}

export interface SubmitSolutionResponse {
  submissionId: string
  verdict: SubmissionVerdict
  passedCount: number
  totalCount: number
  pointsEarned: number
  testResults: TestCaseResult[]
  feedbackMessage?: string
  source: 'backend' | 'local-sandbox'
}

export type TechnicalErrorKind =
  | 'backend_not_configured'
  | 'network_error'
  | 'server_error'

export interface TechnicalErrorState {
  kind: TechnicalErrorKind
  title: string
  message: string
  statusCode?: number
}

export type PreviewMode =
  | 'live'
  | 'preview_passed'
  | 'preview_failed'
  | 'preview_running'
  | 'preview_success_modal'
  | 'preview_error_modal'
  | 'preview_technical_error'
