interface ConstraintsCardProps {
  constraints: string[]
}

export function ConstraintsCard({ constraints }: ConstraintsCardProps) {
  return (
    <section className="surface-card rounded-xl p-4">
      <h2 className="mb-3 text-xs font-semibold tracking-wide text-zinc-400 uppercase">
        Constraints
      </h2>

      <ul className="space-y-1.5 text-[13px]">
        {constraints.map((constraint, index) => (
          <li
            key={index}
            className="font-mono-code leading-relaxed text-zinc-300"
          >
            {constraint}
          </li>
        ))}
      </ul>
    </section>
  )
}
