import type { TraceStep } from '../types/trace'
import { formatDuration } from '../lib/format'
import { KIND_STYLES } from '../lib/kinds'

interface Props {
  steps: TraceStep[]
  durationMs: number
  currentMs: number
  playing: boolean
  speed: number
  onToggle: () => void
  onSeek: (ms: number) => void
  onSpeedChange: (speed: number) => void
}

export function Player({
  steps,
  durationMs,
  currentMs,
  playing,
  speed,
  onToggle,
  onSeek,
  onSpeedChange,
}: Props) {
  const total = Math.max(durationMs, 1)

  return (
   <div className="sticky top-4 z-10 space-y-2 rounded-lg border border-slate-800 bg-slate-900 p-4">
      <div className="relative h-3" aria-hidden="true">
        {steps.map((step) => (
          <span
            key={step.id}
            className={`absolute top-0 h-3 w-1 -translate-x-1/2 rounded-full ${KIND_STYLES[step.kind].dot}`}
            style={{ left: `${(step.startMs / total) * 100}%` }}
          />
        ))}
      </div>

      <input
        type="range"
        min={0}
        max={durationMs}
        step={10}
        value={Math.round(currentMs)}
        onChange={(e) => onSeek(Number(e.target.value))}
        aria-label="Timeline position"
        className="w-full accent-violet-500"
      />

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onToggle}
          className="w-20 rounded-lg bg-violet-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-violet-500"
        >
          {playing ? 'Pause' : 'Play'}
        </button>

        <span className="text-sm tabular-nums text-slate-300">
          {formatDuration(Math.round(currentMs))} / {formatDuration(durationMs)}
        </span>

        <select
          value={speed}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
          aria-label="Playback speed"
          className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-sm text-slate-200"
        >
          <option value={0.5}>0.5x</option>
          <option value={1}>1x</option>
          <option value={2}>2x</option>
          <option value={4}>4x</option>
        </select>
      </div>
    </div>
  )
}