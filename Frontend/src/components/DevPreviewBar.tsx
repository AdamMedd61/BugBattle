import type { PreviewMode } from '../types/challenge'

interface DevPreviewBarProps {
  activeMode: PreviewMode
  onSelectMode: (mode: PreviewMode) => void
}

const PREVIEW_OPTIONS: Array<{ id: PreviewMode; label: string }> = [
  { id: 'live', label: 'Default' },
  { id: 'preview_running', label: 'Running' },
  { id: 'preview_passed', label: 'Passed' },
  { id: 'preview_failed', label: 'Failed' },
  { id: 'preview_success_modal', label: 'Success Modal' },
  { id: 'preview_error_modal', label: 'Error Modal' },
  { id: 'preview_technical_error', label: 'Tech Error' },
]

export function DevPreviewBar({
  activeMode,
  onSelectMode,
}: DevPreviewBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3 text-[11px] text-zinc-500">
      <span>Dev: UI preview</span>

      <div className="flex flex-wrap items-center gap-1">
        {PREVIEW_OPTIONS.map((option) => {
          const isSelected = activeMode === option.id
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onSelectMode(option.id)}
              className={`rounded-md px-2 py-1 text-[11px] font-medium transition ${
                isSelected
                  ? 'bg-[#7C5CFF] text-white'
                  : 'border border-white/[0.07] bg-[#11141B] text-zinc-400 hover:text-zinc-200'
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
