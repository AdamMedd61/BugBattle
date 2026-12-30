import { useState } from 'react'
import {
  CheckCircle2,
  ChevronDown,
  CircleDashed,
  FlaskConical,
  Loader2,
  XCircle,
} from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import type { TestCaseResult } from '../types/challenge'

interface TestResultsPanelProps {
  results: TestCaseResult[]
  sourceLabel: 'live' | 'preview' | 'idle'
}

export function TestResultsPanel({
  results,
  sourceLabel,
}: TestResultsPanelProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const passedCount = results.filter((r) => r.status === 'passed').length
  const hasAnyEvaluated = results.some(
    (r) => r.status === 'passed' || r.status === 'failed',
  )

  return (
    <motion.aside
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.14 }}
      className="glass-card flex h-full flex-col rounded-2xl p-5"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500/20 text-violet-300 ring-1 ring-violet-400/25">
            <FlaskConical className="h-4 w-4" />
          </span>
          <h2 className="text-[15px] font-semibold tracking-tight text-white">
            Test Results
          </h2>
        </div>

        {sourceLabel === 'preview' && (
          <span className="rounded-full border border-indigo-400/30 bg-indigo-500/15 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-indigo-200 uppercase">
            Preview
          </span>
        )}
        {sourceLabel === 'live' && hasAnyEvaluated && (
          <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
            {passedCount}/{results.length}
          </span>
        )}
      </div>

      <div className="space-y-2.5">
        {results.map((tc) => {
          const isExpanded = expandedId === tc.id
          const hasDetails = Boolean(
            tc.input || tc.expectedOutput || tc.actualOutput || tc.errorMessage,
          )

          return (
            <div
              key={tc.id}
              className={`overflow-hidden rounded-xl border transition-colors ${
                tc.status === 'passed'
                  ? 'border-emerald-500/20 bg-[#12193B]/85'
                  : tc.status === 'failed'
                    ? 'border-rose-500/25 bg-[#1D1538]/85'
                    : 'border-white/[0.08] bg-[#121638]/75'
              }`}
            >
              <button
                type="button"
                disabled={!hasDetails}
                onClick={() =>
                  hasDetails && setExpandedId(isExpanded ? null : tc.id)
                }
                className={`flex w-full items-center justify-between gap-2 px-3.5 py-3 text-left ${
                  hasDetails ? 'cursor-pointer hover:bg-white/[0.03]' : 'cursor-default'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {tc.status === 'passed' && (
                    <CheckCircle2 className="h-[18px] w-[18px] shrink-0 fill-emerald-500/20 text-emerald-400" />
                  )}
                  {tc.status === 'failed' && (
                    <XCircle className="h-[18px] w-[18px] shrink-0 fill-rose-500/20 text-rose-400" />
                  )}
                  {tc.status === 'running' && (
                    <Loader2 className="h-[18px] w-[18px] shrink-0 animate-spin text-violet-400" />
                  )}
                  {tc.status === 'idle' && (
                    <CircleDashed className="h-[18px] w-[18px] shrink-0 text-slate-500" />
                  )}

                  <span className="text-[13px] font-medium text-slate-100">
                    {tc.name}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {tc.status === 'passed' && (
                    <span className="text-xs font-semibold text-emerald-400">
                      Passed
                    </span>
                  )}
                  {tc.status === 'failed' && (
                    <span className="text-xs font-semibold text-rose-400">
                      Failed
                    </span>
                  )}
                  {tc.status === 'running' && (
                    <span className="text-xs font-medium text-violet-300">
                      Running
                    </span>
                  )}
                  {tc.status === 'idle' && (
                    <span className="text-xs font-medium text-slate-500">
                      Pending
                    </span>
                  )}

                  {hasDetails && (
                    <ChevronDown
                      className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  )}
                </div>
              </button>

              <AnimatePresence initial={false}>
                {isExpanded && hasDetails && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className="border-t border-white/[0.06] bg-black/20 px-3.5 py-2.5 text-[11.5px]"
                  >
                    <div className="font-mono-code space-y-1 text-slate-300">
                      {tc.input && (
                        <div>
                          <span className="text-slate-500">Input: </span>
                          <span>{tc.input}</span>
                        </div>
                      )}
                      {tc.expectedOutput && (
                        <div>
                          <span className="text-slate-500">Expected: </span>
                          <span className="text-emerald-300">
                            {tc.expectedOutput}
                          </span>
                        </div>
                      )}
                      {tc.actualOutput && (
                        <div>
                          <span className="text-slate-500">Actual: </span>
                          <span
                            className={
                              tc.status === 'passed'
                                ? 'text-emerald-300'
                                : 'text-rose-300'
                            }
                          >
                            {tc.actualOutput}
                          </span>
                        </div>
                      )}
                      {tc.errorMessage && (
                        <div className="text-rose-300">{tc.errorMessage}</div>
                      )}
                      {typeof tc.runtimeMs === 'number' && (
                        <div className="text-slate-500">
                          Runtime: {tc.runtimeMs} ms
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </div>

      {sourceLabel === 'idle' && (
        <p className="mt-auto pt-4 text-[11.5px] leading-relaxed text-slate-400">
          Click <strong className="text-slate-200">Run</strong> to execute your
          code against the test cases, or{' '}
          <strong className="text-slate-200">Submit</strong> to validate your
          solution.
        </p>
      )}
    </motion.aside>
  )
}
