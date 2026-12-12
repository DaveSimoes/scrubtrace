import type { TraceSummary } from '../lib/trace'
import { formatCost, formatDuration, formatTokens } from '../lib/format'

interface Props {
  summary: TraceSummary
}

export function SummaryBar({ summary }: Props) {
  const items = [
    { label: 'Duration', value: formatDuration(summary.durationMs) },
    {
      label: 'Tokens',
      value: `${formatTokens(summary.inputTokens)} in / ${formatTokens(summary.outputTokens)} out`,
    },
    { label: 'Cost', value: formatCost(summary.costUsd) },
    { label: 'Tool calls', value: String(summary.toolCalls) },
    { label: 'Errors', value: String(summary.errors) },
  ]

  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-lg border border-slate-800 bg-slate-900 p-3"
        >
          <dt className="text-xs uppercase tracking-wide text-slate-400">
            {item.label}
          </dt>
          <dd className="mt-1 text-sm font-semibold text-slate-100">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}