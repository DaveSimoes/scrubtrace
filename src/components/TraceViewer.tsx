import { useState } from 'react'
import { usePlayback } from '../hooks/usePlayback'
import { getActiveIndex } from '../lib/playback'
import { summarizeTrace } from '../lib/trace'
import type { Trace, TraceStep } from '../types/trace'
import { DetailPanel } from './DetailPanel'
import { Player } from './Player'
import { StepList } from './StepList'
import { SummaryBar } from './SummaryBar'

interface Props {
  trace: Trace
}

export function TraceViewer({ trace }: Props) {
  const summary = summarizeTrace(trace)
  const { currentMs, playing, speed, setSpeed, seek, toggle } = usePlayback(
    summary.durationMs,
  )
  const [pin, setPin] = useState<{ id: string; atMs: number } | null>(null)

  const activeIndex = getActiveIndex(trace.steps, currentMs)
  const pinned =
    pin !== null && Math.round(pin.atMs) === Math.round(currentMs)
      ? trace.steps.find((step) => step.id === pin.id)
      : undefined
  const selected = pinned ?? trace.steps[Math.max(activeIndex, 0)]

  function select(step: TraceStep) {
    seek(step.startMs)
    setPin({ id: step.id, atMs: step.startMs })
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">{trace.title}</h2>
        <p className="font-mono text-sm text-muted">{trace.model}</p>
      </div>
      <SummaryBar summary={summary} />
      <Player
        steps={trace.steps}
        durationMs={summary.durationMs}
        currentMs={currentMs}
        playing={playing}
        speed={speed}
        onToggle={toggle}
        onSeek={seek}
        onSpeedChange={setSpeed}
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <StepList
          steps={trace.steps}
          currentMs={currentMs}
          selectedId={selected?.id}
          onSelect={select}
        />
        <DetailPanel step={selected} steps={trace.steps} onSelect={select} />
      </div>
    </div>
  )
}