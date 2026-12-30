import { Lightbulb } from 'lucide-react'
import { motion } from 'framer-motion'
import type { ChallengeExample } from '../types/challenge'

interface ExamplesCardProps {
  examples: ChallengeExample[]
}

export function ExamplesCard({ examples }: ExamplesCardProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.06 }}
      className="glass-card rounded-2xl p-5"
    >
      <div className="mb-4 flex items-center gap-2.5">
        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-400/15 text-amber-300">
          <Lightbulb className="h-4 w-4 fill-amber-300/80 text-amber-300" />
        </span>
        <h2 className="text-[15px] font-semibold tracking-tight text-white">
          Examples
        </h2>
      </div>

      <div className="space-y-3.5">
        {examples.map((example, index) => (
          <div key={example.id}>
            {index > 0 && (
              <div className="mb-3.5 border-t border-white/10" aria-hidden="true" />
            )}
            <div className="space-y-1.5 text-[13px]">
              <div className="flex items-baseline gap-3">
                <span className="w-14 shrink-0 text-slate-400">Input:</span>
                <code className="font-mono-code break-all text-slate-100">
                  {example.input}
                </code>
              </div>
              <div className="flex items-baseline gap-3">
                <span className="w-14 shrink-0 text-slate-400">Output:</span>
                <code className="font-mono-code font-medium text-indigo-200">
                  {example.output}
                </code>
              </div>
              {example.explanation && (
                <p className="pt-1 text-xs leading-relaxed text-slate-400">
                  {example.explanation}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </motion.section>
  )
}
