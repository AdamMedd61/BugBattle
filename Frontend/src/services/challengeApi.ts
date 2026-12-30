import type {
  ChallengeDetail,
  RunCodeRequest,
  RunCodeResponse,
  SubmitSolutionRequest,
  SubmitSolutionResponse,
  TechnicalErrorKind,
} from '../types/challenge'

/**
 * Typed error representing backend connectivity, configuration, or HTTP 5xx issues.
 * Intentionally separated from wrong-answer / test-failure verdicts so technical
 * failures never trigger the "Oops! Your solution is incorrect" challenge modal.
 */
export class BackendServiceError extends Error {
  readonly kind: TechnicalErrorKind
  readonly statusCode?: number

  constructor(
    kind: TechnicalErrorKind,
    message: string,
    statusCode?: number,
  ) {
    super(message)
    this.name = 'BackendServiceError'
    this.kind = kind
    this.statusCode = statusCode
  }
}

export interface ChallengeApiConfig {
  baseUrl?: string
  timeoutMs?: number
}

const DEFAULT_TIMEOUT_MS = 15_000

function resolveApiBaseUrl(overrideBaseUrl?: string): string | null {
  const configured =
    overrideBaseUrl ??
    (import.meta.env.VITE_API_BASE_URL as string | undefined)
  if (!configured || configured.trim().length === 0) {
    return null
  }
  return configured.replace(/\/+$/, '')
}

async function requestJson<TResponse>(
  path: string,
  init: RequestInit,
  config?: ChallengeApiConfig,
): Promise<TResponse> {
  const baseUrl = resolveApiBaseUrl(config?.baseUrl)
  if (!baseUrl) {
    throw new BackendServiceError(
      'backend_not_configured',
      'Code execution backend is not connected yet. Set VITE_API_BASE_URL to enable live Run and Submit.',
    )
  }

  const controller = new AbortController()
  const timeout = window.setTimeout(
    () => controller.abort(),
    config?.timeoutMs ?? DEFAULT_TIMEOUT_MS,
  )

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init.headers ?? {}),
      },
      signal: controller.signal,
    })

    if (!response.ok) {
      let detail = `Server responded with HTTP ${response.status}.`
      try {
        const body = (await response.json()) as { message?: string }
        if (body?.message) detail = body.message
      } catch {
        // Ignore non-JSON error payloads
      }
      throw new BackendServiceError('server_error', detail, response.status)
    }

    return (await response.json()) as TResponse
  } catch (err) {
    if (err instanceof BackendServiceError) {
      throw err
    }
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new BackendServiceError(
        'network_error',
        'Execution request timed out while waiting for the backend server.',
      )
    }
    throw new BackendServiceError(
      'network_error',
      'Unable to reach the code execution server. Check your network connection or backend service.',
    )
  } finally {
    window.clearTimeout(timeout)
  }
}

export const challengeApi = {
  isConfigured(config?: ChallengeApiConfig): boolean {
    return resolveApiBaseUrl(config?.baseUrl) !== null
  },

  fetchChallenge(
    challengeId: string,
    config?: ChallengeApiConfig,
  ): Promise<ChallengeDetail> {
    return requestJson<ChallengeDetail>(
      `/challenges/${encodeURIComponent(challengeId)}`,
      { method: 'GET' },
      config,
    )
  },

  runCode(
    payload: RunCodeRequest,
    config?: ChallengeApiConfig,
  ): Promise<RunCodeResponse> {
    return requestJson<RunCodeResponse>(
      `/challenges/${encodeURIComponent(payload.challengeId)}/run`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      config,
    )
  },

  submitSolution(
    payload: SubmitSolutionRequest,
    config?: ChallengeApiConfig,
  ): Promise<SubmitSolutionResponse> {
    return requestJson<SubmitSolutionResponse>(
      `/challenges/${encodeURIComponent(payload.challengeId)}/submit`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      config,
    )
  },
}
