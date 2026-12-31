import { ArrowRight, Check, X } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'

interface SuccessModalProps {
  isOpen: boolean
  pointsEarned: number
  isPreview?: boolean
  onContinue: () => void
  onClose: () => void
}

export function SuccessModal({
  isOpen,
  pointsEarned,
  isPreview = false,
  onContinue,
  onClose,
}: SuccessModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="success-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="surface-card relative w-full max-w-sm rounded-xl p-6"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close success dialog"
              className="absolute top-4 right-4 rounded-md p-1 text-zinc-500 transition hover:bg-white/[0.06] hover:text-zinc-200"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex flex-col items-start">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
                <Check className="h-5 w-5" />
              </div>

              {isPreview && (
                <span className="mb-1.5 text-[11px] font-medium text-zinc-500">
                  Preview
                </span>
              )}

              <h2
                id="success-modal-title"
                className="text-lg font-semibold text-zinc-100"
              >
                All test cases passed
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                Your solution was verified. Earned{' '}
                <span className="font-mono-code font-medium text-zinc-200">
                  +{pointsEarned} pts
                </span>
                .
              </p>

              <button
                type="button"
                onClick={onContinue}
                className="btn-primary mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-medium"
              >
                <span>Continue</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
