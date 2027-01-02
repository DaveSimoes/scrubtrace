import { useState } from 'react'
import { DropZone } from './components/DropZone'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { TraceViewer } from './components/TraceViewer'
import otelSample from './data/otel-flight-search.json'
import { sampleTrace } from './data/sample-trace'
import { parseTrace } from './lib/parseTrace'
import type { Trace } from './types/trace'

const FEATURES = [
  {
    title: 'Private',
    text: 'Files are parsed in your browser. No upload, no account.',
  },
  {
    title: 'Replay',
    text: 'Play, pause, change the speed or drag the timeline to any moment.',
  },
  {
    title: 'OpenTelemetry',
    text: 'Also opens OTLP/JSON traces that follow the GenAI conventions.',
  },
]

const buttonClass =
  'rounded-md border border-line bg-surface px-3 py-1.5 text-sm font-medium text-fg transition-colors hover:bg-subtle'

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
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12">
        {trace === null ? (
          <div className="mx-auto max-w-2xl space-y-8">
            <div className="space-y-3">
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Replay AI agent runs like a video.
              </h1>
              <p className="text-muted">
                Drop a trace file and scrub through every model message, tool
                call and error. It runs entirely in your browser.
              </p>
            </div>

            <DropZone onFile={handleText} onError={setError} />

            {error !== null && (
              <p
                role="alert"
                className="rounded-md border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger"
              >
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
              <span>Or try an example:</span>
              <button
                type="button"
                onClick={() => show(sampleTrace)}
                className={buttonClass}
              >
                Sample trace
              </button>
              <button
                type="button"
                onClick={() =>
                  handleText(JSON.stringify(otelSample), 'OpenTelemetry sample')
                }
                className={buttonClass}
              >
                OpenTelemetry sample
              </button>
            </div>

            <dl className="grid gap-6 border-t border-line pt-8 sm:grid-cols-3">
              {FEATURES.map((feature) => (
                <div key={feature.title}>
                  <dt className="text-sm font-medium">{feature.title}</dt>
                  <dd className="mt-1 text-sm text-muted">{feature.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        ) : (
          <div className="mx-auto max-w-5xl space-y-6">
            <button
              type="button"
              onClick={() => setTrace(null)}
              className={buttonClass}
            >
              ← Load another trace
            </button>
            <TraceViewer key={runId} trace={trace} />
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}