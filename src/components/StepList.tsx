import type { StepKind, TraceStep } from '../types/trace'
import { formatDuration } from '../lib/format'

const KIND_STYLES: Record<StepKind, { label: string; classes: string }> = {
  user: { label: 'User', classes: 'border-sky-500/40 bg-sky-500/10 text-sky-300' },
  assistant: {
    label: 'Model',
    classes: 'border-violet-500/40 bg-violet-500/10 text-violet-300',
  },
  tool_call: {
    label: 'Tool call',
    classes: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  },
  tool_result: {
    label: 'Tool result',
    classes: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  },
  error: { label: 'Error', classes: 'border-red-500/40 bg-red-500/10 text-red-300' },
}

interface Props {
  steps: TraceStep[]
}

export function StepList({ steps }: Props) {
  return (
    <ol className="space-y-3">
      {steps.map((step, index) => {
        const style = KIND_STYLES[step.kind]
        return (
          <li
            key={step.id}
            className={`rounded-lg border p-4 ${style.classes}`}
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
