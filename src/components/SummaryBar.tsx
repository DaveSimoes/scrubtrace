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
    {
      label: 'Errors',
      value: String(summary.errors),
      danger: summary.errors > 0,
    },
  ]

  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-5">
      {items.map((item) => (
        <div
          key={item.label}
          className="bg-surface px-4 py-3 last:col-span-2 sm:last:col-span-1"
        >
          <dt className="text-xs text-muted">{item.label}</dt>
          <dd
            className={`mt-1 font-mono text-sm font-medium tabular-nums ${
              item.danger ? 'text-red-400' : ''
            }`}
          >
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}