import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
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
    <aside className="surface-card flex h-full flex-col rounded-xl p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-xs font-semibold tracking-wide text-zinc-400 uppercase">
          Test Results
        </h2>

        {sourceLabel === 'preview' && (
          <span className="text-[11px] text-zinc-500">Preview</span>
        )}
        {sourceLabel === 'live' && hasAnyEvaluated && (
          <span className="font-mono-code text-xs text-zinc-400">
            {passedCount}/{results.length}
          </span>
        )}
      </div>

      <div className="surface-card overflow-hidden rounded-lg">
        <div className="divide-y divide-white/[0.06]">
          {results.map((tc) => {
            const isExpanded = expandedId === tc.id
            const hasDetails = Boolean(
              tc.input ||
                tc.expectedOutput ||
                tc.actualOutput ||
                tc.errorMessage,
            )

            return (
              <div key={tc.id}>
                <button
                  type="button"
                  disabled={!hasDetails}
                  onClick={() =>
                    hasDetails && setExpandedId(isExpanded ? null : tc.id)
                  }
                  className={`flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left ${
                    hasDetails
                      ? 'cursor-pointer hover:bg-white/[0.03]'
                      : 'cursor-default'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        tc.status === 'passed'
                          ? 'bg-emerald-400'
                          : tc.status === 'failed'
                            ? 'bg-rose-400'
                            : tc.status === 'running'
                              ? 'animate-pulse bg-[#7C5CFF]'
                              : 'bg-zinc-600'
                      }`}
                    />
                    <span className="text-[13px] font-medium text-zinc-200">
                      {tc.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-xs ${
                        tc.status === 'passed'
                          ? 'text-emerald-400'
                          : tc.status === 'failed'
                            ? 'text-rose-400'
                            : tc.status === 'running'
                              ? 'text-zinc-300'
                              : 'text-zinc-500'
                      }`}
                    >
                      {tc.status === 'passed'
                        ? 'Passed'
                        : tc.status === 'failed'
                          ? 'Failed'
                          : tc.status === 'running'
                            ? 'Running'
                            : 'Pending'}
                    </span>

                    {hasDetails && (
                      <ChevronDown
                        className={`h-3.5 w-3.5 text-zinc-500 transition-transform ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    )}
                  </div>
                </button>

                {isExpanded && hasDetails && (
                  <div className="border-t border-white/[0.05] bg-[#0B0D12] px-3 py-2.5 text-[11.5px]">
                    <div className="font-mono-code space-y-1 text-zinc-300">
                      {tc.input && (
                        <div>
                          <span className="text-zinc-500">Input: </span>
                          <span>{tc.input}</span>
                        </div>
                      )}
                      {tc.expectedOutput && (
                        <div>
                          <span className="text-zinc-500">Expected: </span>
                          <span className="text-emerald-400">
                            {tc.expectedOutput}
                          </span>
                        </div>
                      )}
                      {tc.actualOutput && (
                        <div>
                          <span className="text-zinc-500">Actual: </span>
                          <span
                            className={
                              tc.status === 'passed'
                                ? 'text-emerald-400'
                                : 'text-rose-400'
                            }
                          >
                            {tc.actualOutput}
                          </span>
                        </div>
                      )}
                      {tc.errorMessage && (
                        <div className="text-rose-400">{tc.errorMessage}</div>
                      )}
                      {typeof tc.runtimeMs === 'number' && (
                        <div className="text-zinc-500">
                          {tc.runtimeMs} ms
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {sourceLabel === 'idle' && (
        <p className="mt-auto pt-4 text-[11.5px] leading-relaxed text-zinc-500">
          Run your code to check test cases or Submit to lock in your fix.
        </p>
      )}
    </aside>
  )
}
