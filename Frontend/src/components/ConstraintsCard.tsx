import { Info } from 'lucide-react'
import { motion } from 'framer-motion'

interface ConstraintsCardProps {
  constraints: string[]
}

export function ConstraintsCard({ constraints }: ConstraintsCardProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.12 }}
      className="glass-card rounded-2xl p-5"
    >
      <div className="mb-3.5 flex items-center gap-2.5">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-500/25 text-violet-300 ring-1 ring-violet-400/35">
          <Info className="h-3.5 w-3.5" />
        </span>
        <h2 className="text-[15px] font-semibold tracking-tight text-white">
          Constraints
        </h2>
      </div>

      <ul className="space-y-2 text-[13px]">
        {constraints.map((constraint, index) => (
          <li
            key={index}
            className="font-mono-code leading-relaxed text-slate-200/95"
          >
            {constraint}
          </li>
        ))}
      </ul>
    </motion.section>
  )
}
