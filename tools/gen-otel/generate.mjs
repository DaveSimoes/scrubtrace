import { Buffer } from 'node:buffer'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { context, SpanStatusCode, trace } from '@opentelemetry/api'
import { JsonTraceSerializer } from '@opentelemetry/otlp-transformer'
import {
  BasicTracerProvider,
  InMemorySpanExporter,
  SimpleSpanProcessor,
} from '@opentelemetry/sdk-trace-base'

const exporter = new InMemorySpanExporter()
const provider = new BasicTracerProvider({
  spanProcessors: [new SimpleSpanProcessor(exporter)],
})
const tracer = provider.getTracer('scrubtrace-sample')

const T0 = Date.parse('2026-12-11T20:00:00Z')
const at = (ms) => new Date(T0 + ms)

function child(parent, name, startMs, endMs, attributes, build) {
  const ctx = trace.setSpan(context.active(), parent)
  const span = tracer.startSpan(
    name,
    { startTime: at(startMs), attributes },
    ctx,
  )
  if (build) build(span)
  span.end(at(endMs))
}

const root = tracer.startSpan('invoke_agent flight-assistant', {
  startTime: at(0),
  attributes: {
    'gen_ai.operation.name': 'invoke_agent',
    'gen_ai.agent.name': 'flight-assistant',
  },
})

child(
  root,
  'chat example-model',
  120,
  1520,
  {
    'gen_ai.operation.name': 'chat',
    'gen_ai.request.model': 'example-model',
    'gen_ai.usage.input_tokens': 180,
    'gen_ai.usage.output_tokens': 64,
  },
  (span) => {
    span.addEvent(
      'gen_ai.user.message',
      {
        content:
          'Find the cheapest direct flight from Rio de Janeiro to Lisbon next Friday and tell me if it fits under $900.',
      },
      at(120),
    )
    span.addEvent(
      'gen_ai.choice',
      {
        content:
          "I'll search direct flights for next Friday, then compare the cheapest one against the $900 budget.",
      },
      at(1520),
    )
  },
)

child(
  root,
  'execute_tool search_flights',
  1520,
  9520,
  {
    'gen_ai.operation.name': 'execute_tool',
    'gen_ai.tool.name': 'search_flights',
    'gen_ai.tool.call.arguments':
      '{"from":"GIG","to":"LIS","date":"2026-12-18","direct":true}',
  },
  (span) => {
    span.recordException(new Error('search_flights timed out after 8000 ms'))
    span.setStatus({ code: SpanStatusCode.ERROR, message: 'timeout' })
  },
)

child(
  root,
  'chat example-model',
  9600,
  10700,
  {
    'gen_ai.operation.name': 'chat',
    'gen_ai.request.model': 'example-model',
    'gen_ai.usage.input_tokens': 420,
    'gen_ai.usage.output_tokens': 52,
  },
  (span) => {
    span.addEvent(
      'gen_ai.choice',
      {
        content:
          'The search timed out. I will retry with a smaller result limit.',
      },
      at(10700),
    )
  },
)

child(
  root,
  'execute_tool search_flights',
  10700,
  12600,
  {
    'gen_ai.operation.name': 'execute_tool',
    'gen_ai.tool.name': 'search_flights',
    'gen_ai.tool.call.arguments':
      '{"from":"GIG","to":"LIS","date":"2026-12-18","direct":true,"maxResults":5}',
    'gen_ai.tool.call.result':
      '[{"flight":"AL204","priceUsd":842},{"flight":"AL310","priceUsd":915},{"flight":"AL118","priceUsd":968}]',
  },
)

child(
  root,
  'chat example-model',
  12700,
  14800,
  {
    'gen_ai.operation.name': 'chat',
    'gen_ai.request.model': 'example-model',
    'gen_ai.usage.input_tokens': 760,
    'gen_ai.usage.output_tokens': 118,
  },
  (span) => {
    span.addEvent(
      'gen_ai.choice',
      {
        content:
          'The cheapest direct flight is AL204 at $842, which fits under your $900 budget. The next options are $915 and $968, both over budget.',
      },
      at(14800),
    )
  },
)

root.end(at(14800))

const spans = exporter.getFinishedSpans()
const bytes = JsonTraceSerializer.serializeRequest(spans)
const json = JSON.stringify(
  JSON.parse(Buffer.from(bytes).toString('utf8')),
  null,
  2,
)

const out = fileURLToPath(
  new URL('../../samples/otel-flight-search.json', import.meta.url),
)
mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, json)
console.log(`Wrote ${spans.length} spans to ${out}`)