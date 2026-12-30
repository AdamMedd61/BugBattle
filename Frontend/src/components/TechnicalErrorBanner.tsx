import { AlertTriangle, X } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import type { TechnicalErrorState } from '../types/challenge'

interface TechnicalErrorBannerProps {
  error: TechnicalErrorState | null
  onDismiss: () => void
}

export function TechnicalErrorBanner({
  error,
  onDismiss,
}: TechnicalErrorBannerProps) {
  return (
    <AnimatePresence>
      {error && (
        <motion.div
          role="alert"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          className="flex items-start justify-between gap-3 rounded-2xl border border-amber-400/35 bg-amber-950/45 px-4 py-3 text-sm text-amber-100 backdrop-blur-md"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <div>
              <div className="font-semibold text-amber-200">
                {error.title}
                {error.statusCode ? ` (HTTP ${error.statusCode})` : ''}
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-amber-100/80">
                {error.message}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss technical error notice"
            className="rounded-lg p-1 text-amber-200/75 transition hover:bg-amber-400/15 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
