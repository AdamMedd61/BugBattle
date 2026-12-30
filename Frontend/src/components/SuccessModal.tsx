import { useEffect } from 'react'
import confetti from 'canvas-confetti'
import { ArrowRight, Check, Trophy, X } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { HappyRobotMascot } from './RobotMascots'

interface SuccessModalProps {
  isOpen: boolean
  pointsEarned: number
  isPreview?: boolean
  onContinue: () => void
  onClose: () => void
}

const CONFETTI_SPECKS = [
  { top: '14%', left: '12%', color: '#34D399', rotate: 18, delay: 0.1 },
  { top: '22%', left: '28%', color: '#FBBF24', rotate: -24, delay: 0.25 },
  { top: '12%', left: '48%', color: '#60A5FA', rotate: 42, delay: 0.15 },
  { top: '18%', left: '84%', color: '#A78BFA', rotate: -30, delay: 0.3 },
  { top: '36%', left: '8%', color: '#F472B6', rotate: 52, delay: 0.2 },
  { top: '44%', left: '40%', color: '#FACC15', rotate: -14, delay: 0.35 },
]

export function SuccessModal({
  isOpen,
  pointsEarned,
  isPreview = false,
  onContinue,
  onClose,
}: SuccessModalProps) {
  useEffect(() => {
    if (!isOpen) return

    const timer = window.setTimeout(() => {
      confetti({
        particleCount: 55,
        spread: 72,
        origin: { y: 0.56 },
        colors: ['#34D399', '#A78BFA', '#60A5FA', '#FBBF24', '#F472B6'],
        disableForReducedMotion: true,
      })
    }, 180)

    return () => window.clearTimeout(timer)
  }, [isOpen])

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
            className="relative w-full max-w-[580px] overflow-hidden rounded-3xl border border-emerald-400/35 bg-gradient-to-br from-[#07262A] via-[#091B2C] to-[#0A1328] p-6 shadow-[0_28px_70px_-14px_rgba(16,185,129,0.45),inset_0_1px_0_rgba(255,255,255,0.12)] sm:p-8"
          >
            {/* Top-left emerald glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -left-16 h-72 w-72 rounded-full bg-emerald-500/25 blur-3xl"
            />

            {/* Flowing emerald decorative waves at bottom */}
            <svg
              aria-hidden="true"
              viewBox="0 0 600 160"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-32 w-full opacity-75"
            >
              <defs>
                <linearGradient
                  id="successWave1"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="0%"
                >
                  <stop offset="0%" stopColor="#10B981" stopOpacity="0.45" />
                  <stop offset="60%" stopColor="#059669" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#047857" stopOpacity="0.15" />
                </linearGradient>
                <linearGradient
                  id="successWave2"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="0%"
                >
                  <stop offset="0%" stopColor="#34D399" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#0D9488" stopOpacity="0.2" />
                </linearGradient>
              </defs>
              <path
                fill="url(#successWave1)"
                d="M0,96 C140,35 280,145 430,82 C510,50 560,72 600,64 L600,160 L0,160 Z"
              />
              <path
                fill="url(#successWave2)"
                d="M0,122 C170,84 310,42 465,108 C535,138 575,118 600,104 L600,160 L0,160 Z"
              />
            </svg>

            {/* Floating confetti particles */}
            {CONFETTI_SPECKS.map((speck, idx) => (
              <motion.span
                key={idx}
                aria-hidden="true"
                initial={{ opacity: 0, y: -12 }}
                animate={{
                  opacity: [0.4, 0.95, 0.4],
                  y: [-4, 8, -4],
                  rotate: [speck.rotate, speck.rotate + 20, speck.rotate],
                }}
                transition={{
                  duration: 3.2,
                  delay: speck.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="pointer-events-none absolute h-2.5 w-1.5 rounded-sm"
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
              aria-label="Close success dialog"
              className="absolute top-4 right-4 z-20 rounded-full p-1.5 text-slate-300/80 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative z-10 grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
              {/* Left: Animated Checkmark + Happy 3D Robot */}
              <div className="flex flex-col items-center sm:col-span-5">
                <motion.div
                  initial={{ scale: 0, rotate: -30 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{
                    type: 'spring',
                    stiffness: 340,
                    damping: 18,
                    delay: 0.1,
                  }}
                  className="mb-1 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500 text-white shadow-[0_0_28px_rgba(16,185,129,0.85)] ring-4 ring-emerald-400/25"
                >
                  <Check className="h-6 w-6 stroke-[3]" />
                </motion.div>

                <HappyRobotMascot />
              </div>

              {/* Right: Copy + Points + Continue CTA */}
              <div className="flex flex-col items-center text-center sm:col-span-7 sm:items-start sm:text-left">
                {isPreview && (
                  <span className="mb-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-emerald-200 uppercase">
                    UI Preview Mode
                  </span>
                )}

                <h2
                  id="success-modal-title"
                  className="text-3xl font-extrabold tracking-tight text-white"
                >
                  Excellent! <span aria-hidden="true">🎉</span>
                </h2>
                <p className="mt-1.5 text-sm text-emerald-100/85">
                  Your solution is correct!
                </p>

                <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-amber-300/20 bg-[#0B1726]/85 px-4 py-2 shadow-inner">
                  <Trophy className="h-4 w-4 text-amber-400" />
                  <span className="text-sm font-bold text-white">
                    +{pointsEarned} pts
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onContinue}
                  className="neon-submit-btn mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-semibold text-white sm:w-auto"
                >
                  <span>Continue</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
