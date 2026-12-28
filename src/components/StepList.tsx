import { useEffect, useRef } from 'react'
import type { TraceStep } from '../types/trace'
import { formatDuration } from '../lib/format'
import { KIND_STYLES } from '../lib/kinds'

interface Props {
  steps: TraceStep[]
  currentMs: number
  selectedId: string | undefined
  onSelect: (step: TraceStep) => void
}

export function StepList({ steps, currentMs, selectedId, onSelect }: Props) {
  const selectedRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    selectedRef.current?.scrollIntoView({ block: 'nearest' })
  }, [selectedId])

  return (
    <ol className="max-h-[32rem] min-w-0 overflow-y-auto rounded-xl border border-line bg-surface">
      {steps.map((step, index) => {
        const style = KIND_STYLES[step.kind]
        const isSelected = step.id === selectedId
        const isFuture = step.startMs > currentMs

        return (
          <li key={step.id} className="border-b border-line last:border-b-0">
            <button
              type="button"
              ref={isSelected ? selectedRef : null}
              onClick={() => onSelect(step)}
              aria-current={isSelected ? 'step' : undefined}
              className={`flex w-full items-center gap-3 border-l-2 px-3 py-2.5 text-left text-sm transition-colors hover:bg-subtle ${
                isSelected ? 'border-fg bg-subtle' : 'border-transparent'
              } ${isFuture ? 'opacity-50' : ''}`}
            >
              <span
                aria-hidden="true"
                className={`size-2 shrink-0 rounded-full ${style.dot}`}
              />
              <span className="w-5 shrink-0 font-mono text-xs text-muted">
                {index + 1}
              </span>
              <span className="min-w-0 flex-1 truncate">
                <span className="font-medium">{step.title}</span>
                <span className="ml-2 text-xs text-muted">{style.label}</span>
              </span>
              <span className="shrink-0 font-mono text-xs tabular-nums text-muted">
                {formatDuration(step.startMs)}
              </span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}