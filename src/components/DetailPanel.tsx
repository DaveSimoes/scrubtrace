import { useState } from 'react'
import type { TraceStep } from '../types/trace'
import { formatContent } from '../lib/content'
import { formatCost, formatDuration, formatTokens } from '../lib/format'
import { KIND_STYLES } from '../lib/kinds'

interface Props {
  step: TraceStep | undefined
  steps: TraceStep[]
  onSelect: (step: TraceStep) => void
}

export function DetailPanel({ step, steps, onSelect }: Props) {
  const [copied, setCopied] = useState(false)

  if (!step) return null

  const style = KIND_STYLES[step.kind]
  const parent = steps.find((other) => other.id === step.parentId)
  const children = steps.filter((other) => other.parentId === step.id)
  const related = [
    ...(parent ? [{ label: 'Responds to', step: parent }] : []),
    ...children.map((child) => ({ label: 'Outcome', step: child })),
  ]

  const stats = [
    { label: 'Start', value: formatDuration(step.startMs) },
    { label: 'Duration', value: formatDuration(step.durationMs) },
  ]
  if (step.usage) {
    stats.push(
      { label: 'Tokens in', value: formatTokens(step.usage.inputTokens) },
      { label: 'Tokens out', value: formatTokens(step.usage.outputTokens) },
    )
    if (step.usage.costUsd !== undefined) {
      stats.push({ label: 'Cost', value: formatCost(step.usage.costUsd) })
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(step?.content ?? '')
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard access can be blocked by the browser; nothing to do.
    }
  }

  return (
    <section className="min-w-0 rounded-xl border border-line bg-surface">
      <header className="flex items-start justify-between gap-3 border-b border-line px-4 py-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-muted">
            <span
              aria-hidden="true"
              className={`size-2 rounded-full ${style.dot}`}
            />
            {style.label}
            {step.toolName && <span className="font-mono">· {step.toolName}</span>}
          </div>
          <h3 className="mt-1 truncate text-base font-semibold">{step.title}</h3>
        </div>
        <button
          type="button"
          onClick={() => void copy()}
          className="shrink-0 rounded-md border border-line px-2.5 py-1 text-xs text-muted transition-colors hover:bg-subtle hover:text-fg"
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </header>

      <dl className="flex flex-wrap gap-x-8 gap-y-3 border-b border-line px-4 py-3">
        {stats.map((stat) => (
          <div key={stat.label}>
            <dt className="text-xs text-muted">{stat.label}</dt>
            <dd className="mt-0.5 font-mono text-sm tabular-nums">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>

      <pre className="max-h-80 overflow-auto whitespace-pre-wrap break-words px-4 py-3 font-mono text-[13px] leading-relaxed">
        {formatContent(step.content) || '(empty)'}
      </pre>

      {related.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-3 text-xs text-muted">
          {related.map((item) => (
            <button
              key={`${item.label}-${item.step.id}`}
              type="button"
              onClick={() => onSelect(item.step)}
              className="rounded-md border border-line px-2 py-1 transition-colors hover:bg-subtle hover:text-fg"
            >
              {item.label}: <span className="text-fg">{item.step.title}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  )
}