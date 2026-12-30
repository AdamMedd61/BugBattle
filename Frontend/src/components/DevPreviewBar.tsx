import { Eye } from 'lucide-react'
import type { PreviewMode } from '../types/challenge'

interface DevPreviewBarProps {
  activeMode: PreviewMode
  onSelectMode: (mode: PreviewMode) => void
}

const PREVIEW_OPTIONS: Array<{ id: PreviewMode; label: string }> = [
  { id: 'live', label: 'Default (Live API)' },
  { id: 'preview_running', label: 'Running' },
  { id: 'preview_passed', label: 'All Passed' },
  { id: 'preview_failed', label: 'Tests Failed' },
  { id: 'preview_success_modal', label: 'Success Modal' },
  { id: 'preview_error_modal', label: 'Error Modal' },
  { id: 'preview_technical_error', label: 'Technical Error' },
]

export function DevPreviewBar({
  activeMode,
  onSelectMode,
}: DevPreviewBarProps) {
  return (
    <div className="glass-card flex flex-wrap items-center justify-between gap-2.5 rounded-2xl px-4 py-2.5">
      <div className="flex items-center gap-2 text-xs font-medium text-indigo-200/90">
        <Eye className="h-3.5 w-3.5 text-violet-400" />
        <span>UI State Preview</span>
        <span className="rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[10px] text-slate-400">
          Frontend Only — Not Real Execution
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {PREVIEW_OPTIONS.map((option) => {
          const isSelected = activeMode === option.id
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onSelectMode(option.id)}
              className={`rounded-lg px-2.5 py-1 text-[11.5px] font-medium transition ${
                isSelected
                  ? 'bg-violet-600 text-white shadow-[0_0_12px_rgba(124,58,237,0.5)]'
                  : 'border border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.09] hover:text-white'
              }`}
            >
              {option.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
