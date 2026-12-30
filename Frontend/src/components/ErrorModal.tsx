import { RotateCcw, X } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { SadRobotMascot } from './RobotMascots'

interface ErrorModalProps {
  isOpen: boolean
  subtitle?: string
  isPreview?: boolean
  onTryAgain: () => void
  onClose: () => void
}

const FLOATING_EMBER_SPECKS = [
  { top: '16%', left: '14%', color: '#FB7185', delay: 0.1 },
  { top: '22%', left: '78%', color: '#F43F5E', delay: 0.25 },
  { top: '42%', left: '46%', color: '#FDA4AF', delay: 0.15 },
  { top: '58%', left: '86%', color: '#FB7185', delay: 0.35 },
]

export function ErrorModal({
  isOpen,
  subtitle = 'Check your logic and try again.',
  isPreview = false,
  onTryAgain,
  onClose,
}: ErrorModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="error-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#040717]/75 p-4 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 16 }}
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[580px] overflow-hidden rounded-3xl border border-rose-500/35 bg-gradient-to-br from-[#2B0C20] via-[#1C0E28] to-[#0D1027] p-6 shadow-[0_28px_70px_-14px_rgba(244,63,94,0.45),inset_0_1px_0_rgba(255,255,255,0.1)] sm:p-8"
          >
            {/* Red/Pink radial glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 left-12 h-64 w-64 rounded-full bg-rose-500/25 blur-3xl"
            />

            {/* Flowing crimson bottom waves */}
            <svg
              aria-hidden="true"
              viewBox="0 0 600 160"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-32 w-full opacity-80"
            >
              <defs>
                <linearGradient
                  id="errorWave1"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="0%"
                >
                  <stop offset="0%" stopColor="#E11D48" stopOpacity="0.4" />
                  <stop offset="55%" stopColor="#BE123C" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#881337" stopOpacity="0.18" />
                </linearGradient>
                <linearGradient
                  id="errorWave2"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="0%"
                >
                  <stop offset="0%" stopColor="#FB7185" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#E11D48" stopOpacity="0.22" />
                </linearGradient>
              </defs>
              <path
                fill="url(#errorWave1)"
                d="M0,104 C150,48 310,148 450,88 C520,58 568,78 600,66 L600,160 L0,160 Z"
              />
              <path
                fill="url(#errorWave2)"
                d="M0,128 C165,92 315,52 470,114 C535,140 578,120 600,108 L600,160 L0,160 Z"
              />
            </svg>

            {/* Subtle floating embers */}
            {FLOATING_EMBER_SPECKS.map((speck, idx) => (
              <motion.span
                key={idx}
                aria-hidden="true"
                animate={{ opacity: [0.25, 0.75, 0.25], y: [-3, 5, -3] }}
                transition={{
                  duration: 3,
                  delay: speck.delay,
                  repeat: Infinity,
                }}
                className="pointer-events-none absolute h-2 w-2 rounded-sm opacity-60"
                style={{
                  top: speck.top,
                  left: speck.left,
                  backgroundColor: speck.color,
                }}
              />
            ))}

            {/* Close button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close error dialog"
              className="absolute top-4 right-4 z-20 rounded-full p-1.5 text-slate-300/80 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative z-10 grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
              {/* Left: Red X Badge + Sad Sitting Robot */}
              <div className="flex flex-col items-center sm:col-span-5">
                <motion.div
                  initial={{ scale: 0, rotate: 25 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{
                    type: 'spring',
                    stiffness: 340,
                    damping: 18,
                    delay: 0.1,
                  }}
                  className="mb-1 flex h-12 w-12 items-center justify-center rounded-full bg-rose-500 text-white shadow-[0_0_28px_rgba(244,63,94,0.85)] ring-4 ring-rose-400/25"
                >
                  <X className="h-6 w-6 stroke-[3]" />
                </motion.div>

                <SadRobotMascot />
              </div>

              {/* Right: Oops Copy + Try Again CTA */}
              <div className="flex flex-col items-center text-center sm:col-span-7 sm:items-start sm:text-left">
                {isPreview && (
                  <span className="mb-2 rounded-full border border-rose-400/30 bg-rose-500/15 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-rose-200 uppercase">
                    UI Preview Mode
                  </span>
                )}

                <h2
                  id="error-modal-title"
                  className="text-3xl font-extrabold tracking-tight text-white"
                >
                  Oops! <span aria-hidden="true">🙁</span>
                </h2>
                <p className="mt-1.5 text-sm font-medium text-rose-100/90">
                  Your solution is incorrect.
                </p>
                <p className="mt-1 text-xs text-rose-200/70">{subtitle}</p>

                <button
                  type="button"
                  onClick={onTryAgain}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-rose-600 via-rose-500 to-pink-600 px-7 py-3 text-sm font-semibold text-white shadow-[0_0_24px_rgba(244,63,94,0.55),inset_0_1px_0_rgba(255,255,255,0.25)] transition hover:brightness-110 sm:w-auto"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Try Again</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
