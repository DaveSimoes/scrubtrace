import { useRef } from 'react'
import type { StepKind, TraceStep } from '../types/trace'
import { formatDuration } from '../lib/format'
import { KIND_STYLES } from '../lib/kinds'
import { getActiveIndex } from '../lib/playback'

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

const LANES: { label: string; kinds: StepKind[] }[] = [
  { label: 'User', kinds: ['user'] },
  { label: 'Model', kinds: ['assistant'] },
  { label: 'Tools', kinds: ['tool_call', 'tool_result'] },
  { label: 'Errors', kinds: ['error'] },
]

const SPEEDS = [0.5, 1, 2, 4]
const RULER = [0, 0.25, 0.5, 0.75, 1]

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
  const trackRef = useRef<HTMLDivElement>(null)
  const total = Math.max(durationMs, 1)
  const activeId = steps[getActiveIndex(steps, currentMs)]?.id

  function seekFromPointer(clientX: number) {
    const rect = trackRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0) return
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
    onSeek(Math.round(ratio * durationMs))
  }

  return (
    <div className="sticky top-4 z-10 space-y-3 rounded-xl border border-line bg-surface p-4">
      <div>
        <div className="flex">
          <div className="w-14 shrink-0" />
          <div className="flex flex-1 justify-between pb-1 font-mono text-[10px] text-muted">
            {RULER.map((position) => (
              <span key={position}>
                {formatDuration(Math.round(durationMs * position))}
              </span>
            ))}
          </div>
        </div>

        <div className="flex">
          <div className="w-14 shrink-0 pt-px">
            {LANES.map((lane) => (
              <div
                key={lane.label}
                className="flex h-6 items-center font-mono text-[11px] text-muted"
              >
                {lane.label}
              </div>
            ))}
          </div>

          <div
            ref={trackRef}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              seekFromPointer(e.clientX)
            }}
            onPointerMove={(e) => {
              if (e.buttons === 1) seekFromPointer(e.clientX)
            }}
            className="relative flex-1 cursor-pointer touch-none overflow-hidden rounded-md border border-line bg-canvas focus-within:ring-2 focus-within:ring-fg/40"
          >
            <div aria-hidden="true">
              {LANES.map((lane) => (
                <div
                  key={lane.label}
                  className="relative h-6 border-b border-line last:border-b-0"
                >
                  {steps
                    .filter((step) => lane.kinds.includes(step.kind))
                    .map((step) => {
                      const left = (step.startMs / total) * 100
                      const width = (step.durationMs / total) * 100
                      const isFuture = step.startMs > currentMs
                      const isActive = step.id === activeId
                      return (
                        <span
                          key={step.id}
                          title={`${step.title} · ${formatDuration(step.startMs)}`}
                          className={`absolute top-1 h-4 rounded-sm ${KIND_STYLES[step.kind].dot} ${
                            isFuture ? 'opacity-40' : ''
                          } ${isActive ? 'ring-1 ring-fg' : ''}`}
                          style={{
                            left: `${left}%`,
                            width: step.durationMs > 0 ? `${width}%` : '6px',
                            minWidth: '4px',
                          }}
                        />
                      )
                    })}
                </div>
              ))}
              <div
                className="pointer-events-none absolute inset-y-0 w-px bg-fg"
                style={{ left: `${(currentMs / total) * 100}%` }}
              />
            </div>

            <input
              type="range"
              min={0}
              max={durationMs}
              step={10}
              value={Math.round(currentMs)}
              onChange={(e) => onSeek(Number(e.target.value))}
              aria-label="Timeline position"
              className="sr-only"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggle}
            className="w-20 rounded-md bg-fg px-3 py-1.5 text-sm font-medium text-canvas transition-opacity hover:opacity-90"
          >
            {playing ? 'Pause' : 'Play'}
          </button>
          <span className="font-mono text-sm tabular-nums text-muted">
            {formatDuration(Math.round(currentMs))} / {formatDuration(durationMs)}
          </span>
        </div>

        <select
          value={speed}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
          aria-label="Playback speed"
          className="rounded-md border border-line bg-canvas px-2 py-1.5 text-sm text-fg"
        >
          {SPEEDS.map((value) => (
            <option key={value} value={value}>
              {value}x
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}