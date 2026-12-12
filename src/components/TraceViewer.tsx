import { usePlayback } from '../hooks/usePlayback'
import { getActiveIndex } from '../lib/playback'
import { summarizeTrace } from '../lib/trace'
import type { Trace } from '../types/trace'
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

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">{trace.title}</h2>
        <p className="text-sm text-slate-400">{trace.model}</p>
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
      <StepList
        steps={trace.steps}
        currentIndex={getActiveIndex(trace.steps, currentMs)}
      />
    </div>
  )
}