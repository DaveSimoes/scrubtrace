import { useState } from 'react'
import { DropZone } from './components/DropZone'
import { TraceViewer } from './components/TraceViewer'
import otelSample from './data/otel-flight-search.json'
import { sampleTrace } from './data/sample-trace'
import { parseTrace } from './lib/parseTrace'
import type { Trace } from './types/trace'

export default function App() {
  const [trace, setTrace] = useState<Trace | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [runId, setRunId] = useState(0)

  function show(next: Trace) {
    setTrace(next)
    setError(null)
    setRunId((id) => id + 1)
  }

  function handleText(text: string, name: string) {
    const result = parseTrace(text)
    if (result.ok) show(result.trace)
    else setError(`${name}: ${result.error}`)
  }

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
          <div className="space-y-4">
            <DropZone onFile={handleText} onError={setError} />
            {error !== null && (
              <p
                role="alert"
                className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300"
              >
                {error}
              </p>
            )}
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => show(sampleTrace)}
                className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500"
              >
                Load sample trace
              </button>
              <button
                type="button"
                onClick={() =>
                  handleText(
                    JSON.stringify(otelSample),
                    'OpenTelemetry sample',
                  )
                }
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 hover:border-slate-500"
              >
                Load OpenTelemetry sample
              </button>
            </div>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setTrace(null)}
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-200 hover:border-slate-500"
            >
              Load another trace
            </button>
            <TraceViewer key={runId} trace={trace} />
          </>
        )}
      </div>
    </main>
  )
}