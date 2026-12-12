import { useState } from 'react'
import { SummaryBar } from './components/SummaryBar'
import { StepList } from './components/StepList'
import { sampleTrace } from './data/sample-trace'
import { summarizeTrace } from './lib/trace'
import type { Trace } from './types/trace'

export default function App() {
  const [trace, setTrace] = useState<Trace | null>(null)

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-10">
        <header>
          <h1 className="text-3xl font-bold">scrubtrace</h1>
          <p className="mt-1 text-slate-400">
            Replay AI agent runs like a video. Drop a trace, scrub the timeline.
          </p>
        </header>

        {trace === null ? (
          <button
            type="button"
            onClick={() => setTrace(sampleTrace)}
            className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500"
          >
            Load sample trace
          </button>
        ) : (
          <>
            <div>
              <h2 className="text-lg font-semibold">{trace.title}</h2>
              <p className="text-sm text-slate-400">{trace.model}</p>
            </div>
            <SummaryBar summary={summarizeTrace(trace)} />
            <StepList steps={trace.steps} />
          </>
        )}
      </div>
    </main>
  )
}