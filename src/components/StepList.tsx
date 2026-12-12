import { useEffect, useRef } from 'react'
import type { TraceStep } from '../types/trace'
import { formatDuration } from '../lib/format'
import { KIND_STYLES } from '../lib/kinds'

interface Props {
  steps: TraceStep[]
  currentIndex: number
}

export function StepList({ steps, currentIndex }: Props) {
  const activeRef = useRef<HTMLLIElement | null>(null)

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest' })
  }, [currentIndex])

  return (
    <ol className="space-y-3">
      {steps.map((step, index) => {
        const style = KIND_STYLES[step.kind]
        const isActive = index === currentIndex
        const isFuture = index > currentIndex

        return (
          <li
            key={step.id}
            ref={isActive ? activeRef : null}
            aria-current={isActive ? 'step' : undefined}
            className={`rounded-lg border p-4 transition-opacity duration-300 motion-reduce:transition-none ${style.classes} ${
              isFuture ? 'opacity-30' : 'opacity-100'
            } ${isActive ? 'ring-2 ring-violet-400' : ''}`}
          >
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="font-semibold uppercase tracking-wide">
                {index + 1}. {style.label}
              </span>
              <span className="text-slate-400">
                {formatDuration(step.startMs)}
                {step.durationMs > 0 && ` · ${formatDuration(step.durationMs)}`}
              </span>
            </div>
            <h3 className="mt-2 text-sm font-semibold text-slate-100">
              {step.title}
            </h3>
            <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-300">
              {step.content}
            </p>
          </li>
        )
      })}
    </ol>
  )
}