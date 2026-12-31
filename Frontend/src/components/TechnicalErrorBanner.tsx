import { AlertTriangle, X } from 'lucide-react'
import type { TechnicalErrorState } from '../types/challenge'

interface TechnicalErrorBannerProps {
  error: TechnicalErrorState | null
  onDismiss: () => void
}

export function TechnicalErrorBanner({
  error,
  onDismiss,
}: TechnicalErrorBannerProps) {
  if (!error) return null

  return (
    <div
      role="alert"
      className="flex items-start justify-between gap-3 rounded-xl border border-amber-500/25 bg-amber-950/30 px-4 py-3 text-xs text-amber-100"
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
        <div>
          <div className="font-medium text-amber-200">
            {error.title}
            {error.statusCode ? ` (${error.statusCode})` : ''}
          </div>
          <p className="mt-0.5 text-amber-100/75">{error.message}</p>
        </div>
      </div>

      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss technical error notice"
        className="rounded p-1 text-amber-200/70 transition hover:bg-white/10 hover:text-white"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}
