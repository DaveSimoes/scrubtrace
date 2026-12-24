import type { Trace, TraceStep } from '../types/trace'
import type { ParseResult } from './parseTrace'

type Obj = Record<string, unknown>
type Attrs = Record<string, string | number | boolean>

interface SpanEvent {
  name: string
  timeNs?: bigint
  attributes: Attrs
}

interface Span {
  spanId: string
  parentSpanId?: string
  name: string
  startNs: bigint
  endNs: bigint
  attributes: Attrs
  events: SpanEvent[]
  isError: boolean
  statusMessage?: string
}

const NS_PER_MS = 1000000n
const MAX_NS = 100000000000000000000n

function isObj(value: unknown): value is Obj {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function toNs(value: unknown): bigint | undefined {
  let ns: bigint | undefined
  if (typeof value === 'string' && /^\d+$/.test(value)) {
    ns = BigInt(value)
  } else if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
    ns = BigInt(Math.round(value))
  }
  return ns !== undefined && ns <= MAX_NS ? ns : undefined
}

function readValue(value: unknown): string | number | boolean | undefined {
  if (!isObj(value)) return undefined
  const { stringValue, boolValue, intValue, doubleValue } = value
  if (typeof stringValue === 'string') return stringValue
  if (typeof boolValue === 'boolean') return boolValue
  if (typeof doubleValue === 'number') return doubleValue
  if (typeof intValue === 'number') return intValue
  if (typeof intValue === 'string') {
    const n = Number(intValue)
    return Number.isFinite(n) ? n : undefined
  }
  return undefined
}

function readAttributes(list: unknown): Attrs {
  const attrs: Attrs = {}
  if (!Array.isArray(list)) return attrs
  for (const item of list) {
    if (!isObj(item) || typeof item.key !== 'string') continue
    const value = readValue(item.value)
    if (value !== undefined) attrs[item.key] = value
  }
  return attrs
}

function str(attrs: Attrs, key: string): string | undefined {
  const value = attrs[key]
  return typeof value === 'string' ? value : undefined
}

function num(attrs: Attrs, key: string): number | undefined {
  const value = attrs[key]
  return typeof value === 'number' ? value : undefined
}

function readSpan(raw: unknown): Span | undefined {
  if (!isObj(raw)) return undefined
  const startNs = toNs(raw.startTimeUnixNano)
  const endNs = toNs(raw.endTimeUnixNano)
  if (
    typeof raw.spanId !== 'string' ||
    typeof raw.name !== 'string' ||
    startNs === undefined ||
    endNs === undefined
  ) {
    return undefined
  }

  const events: SpanEvent[] = []
  if (Array.isArray(raw.events)) {
    for (const event of raw.events) {
      if (!isObj(event) || typeof event.name !== 'string') continue
      events.push({
        name: event.name,
        timeNs: toNs(event.timeUnixNano),
        attributes: readAttributes(event.attributes),
      })
    }
  }

  const status = isObj(raw.status) ? raw.status : {}
  return {
    spanId: raw.spanId,
    parentSpanId:
      typeof raw.parentSpanId === 'string' && raw.parentSpanId !== ''
        ? raw.parentSpanId
        : undefined,
    name: raw.name,
    startNs,
    endNs: endNs < startNs ? startNs : endNs,
    attributes: readAttributes(raw.attributes),
    events,
    isError: status.code === 2 || status.code === 'STATUS_CODE_ERROR',
    statusMessage:
      typeof status.message === 'string' && status.message !== ''
        ? status.message
        : undefined,
  }
}

function collectSpans(data: Obj): Span[] {
  const spans: Span[] = []
  const resources = Array.isArray(data.resourceSpans) ? data.resourceSpans : []
  for (const resource of resources) {
    if (!isObj(resource)) continue
    const scopes = Array.isArray(resource.scopeSpans)
      ? resource.scopeSpans
      : Array.isArray(resource.instrumentationLibrarySpans)
        ? resource.instrumentationLibrarySpans
        : []
    for (const scope of scopes) {
      if (!isObj(scope) || !Array.isArray(scope.spans)) continue
      for (const raw of scope.spans) {
        const span = readSpan(raw)
        if (span) spans.push(span)
      }
    }
  }
  return spans
}

function operationOf(span: Span): string {
  return str(span.attributes, 'gen_ai.operation.name') ?? span.name.split(' ')[0]
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

function eventText(event: SpanEvent | undefined): string {
  return event ? (str(event.attributes, 'content') ?? '') : ''
}

function errorMessage(span: Span): string {
  const exception = span.events.find((event) => event.name === 'exception')
  const fromEvent = exception
    ? str(exception.attributes, 'exception.message')
    : undefined
  return fromEvent ?? span.statusMessage ?? 'The span reported an error.'
}

function stepsForSpan(span: Span, rel: (ns: bigint) => number): TraceStep[] {
  const startMs = rel(span.startNs)
  const endMs = rel(span.endNs)
  const durationMs = Math.max(0, endMs - startMs)
  const operation = operationOf(span)
  const steps: TraceStep[] = []

  if (
    operation === 'chat' ||
    operation === 'text_completion' ||
    operation === 'generate_content'
  ) {
    span.events.forEach((event, index) => {
      if (event.name !== 'gen_ai.user.message') return
      const at =
        event.timeNs === undefined
          ? startMs
          : clamp(rel(event.timeNs), startMs, endMs)
      steps.push({
        id: `${span.spanId}:user:${index}`,
        kind: 'user',
        startMs: at,
        durationMs: 0,
        title: 'User message',
        content: eventText(event),
      })
    })

    const choice = span.events.find((event) => event.name === 'gen_ai.choice')
    const step: TraceStep = {
      id: span.spanId,
      kind: 'assistant',
      startMs,
      durationMs,
      title: 'Model response',
      content: choice ? eventText(choice) : '(content not recorded)',
    }
    const inputTokens = num(span.attributes, 'gen_ai.usage.input_tokens')
    const outputTokens = num(span.attributes, 'gen_ai.usage.output_tokens')
    if (inputTokens !== undefined || outputTokens !== undefined) {
      step.usage = {
        inputTokens: inputTokens ?? 0,
        outputTokens: outputTokens ?? 0,
      }
    }
    steps.push(step)
  } else if (operation === 'execute_tool') {
    const toolName =
      str(span.attributes, 'gen_ai.tool.name') ??
      span.name.replace(/^execute_tool\s*/, '')
    const call: TraceStep = {
      id: span.spanId,
      kind: 'tool_call',
      startMs,
      durationMs,
      title: toolName || 'Tool call',
      content: str(span.attributes, 'gen_ai.tool.call.arguments') ?? '',
    }
    if (toolName) call.toolName = toolName
    steps.push(call)

    const result = str(span.attributes, 'gen_ai.tool.call.result')
    if (!span.isError && result !== undefined) {
      const resultStep: TraceStep = {
        id: `${span.spanId}:result`,
        kind: 'tool_result',
        startMs: endMs,
        durationMs: 0,
        title: `${call.title} result`,
        content: result,
        parentId: span.spanId,
      }
      if (toolName) resultStep.toolName = toolName
      steps.push(resultStep)
    }
  }

  if (span.isError) {
    const failed = steps.find((step) => step.id === span.spanId)
    const error: TraceStep = {
      id: `${span.spanId}:error`,
      kind: 'error',
      startMs: endMs,
      durationMs: 0,
      title: operation === 'execute_tool' ? 'Tool error' : 'Error',
      content: errorMessage(span),
    }
    if (failed) error.parentId = failed.id
    if (failed?.toolName) error.toolName = failed.toolName
    steps.push(error)
  }

  return steps
}

export function isOtlpTrace(data: unknown): boolean {
  return isObj(data) && Array.isArray(data.resourceSpans)
}

export function importOtlp(data: unknown): ParseResult {
  if (!isObj(data)) {
    return { ok: false, error: 'The OpenTelemetry file must be a JSON object.' }
  }

  const spans = collectSpans(data)
  if (spans.length === 0) {
    return { ok: false, error: 'No spans were found in "resourceSpans".' }
  }

  const ordered = [...spans].sort((a, b) =>
    a.startNs < b.startNs ? -1 : a.startNs > b.startNs ? 1 : 0,
  )
  const t0 = ordered[0].startNs
  const rel = (ns: bigint) => Math.max(0, Number((ns - t0) / NS_PER_MS))

  const steps: TraceStep[] = []
  let model: string | undefined
  for (const span of ordered) {
    model ??= str(span.attributes, 'gen_ai.request.model')
    steps.push(...stepsForSpan(span, rel))
  }

  if (steps.length === 0) {
    return {
      ok: false,
      error:
        'No GenAI chat or tool spans were found, so there is nothing to replay.',
    }
  }
  steps.sort((a, b) => a.startMs - b.startMs)

  const root =
    ordered.find((span) => span.parentSpanId === undefined) ?? ordered[0]
  const trace: Trace = {
    version: 1,
    title: root.name,
    model: model ?? 'unknown',
    startedAt: new Date(Number(t0 / NS_PER_MS)).toISOString(),
    steps,
  }
  return { ok: true, trace }
}