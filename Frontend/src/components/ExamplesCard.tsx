import type { ChallengeExample } from '../types/challenge'

interface ExamplesCardProps {
  examples: ChallengeExample[]
}

export function ExamplesCard({ examples }: ExamplesCardProps) {
  return (
    <section className="surface-card rounded-xl p-4">
      <h2 className="mb-3 text-xs font-semibold tracking-wide text-zinc-400 uppercase">
        Examples
      </h2>

      <div className="divide-y divide-white/[0.06]">
        {examples.map((example, index) => (
          <div
            key={example.id}
            className={index === 0 ? 'pb-3' : 'pt-3 pb-1'}
          >
            <div className="space-y-1 text-[13px]">
              <div className="flex items-baseline gap-3">
                <span className="w-14 shrink-0 text-xs text-zinc-500">
                  Input
                </span>
                <code className="font-mono-code break-all text-zinc-200">
                  {example.input}
                </code>
              </div>
              <div className="flex items-baseline gap-3">
                <span className="w-14 shrink-0 text-xs text-zinc-500">
                  Output
                </span>
                <code className="font-mono-code font-medium text-zinc-100">
                  {example.output}
                </code>
              </div>
              {example.explanation && (
                <p className="pt-1 text-xs leading-relaxed text-zinc-500">
                  {example.explanation}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
